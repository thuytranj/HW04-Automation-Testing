import { readFile, stat } from 'node:fs/promises';
import { join, relative, resolve } from 'node:path';
import zip from 'playwright-core/lib/utilsBundle';
import project from '../data/project.json' with { type: 'json' };

const outcomes = ['expected', 'unexpected', 'flaky', 'skipped'];

function requireMatch(condition, message) {
  if (!condition) throw new Error(message);
}

// Playwright 1.65 stores its report data as an embedded ZIP. Use its bundled
// ZIP reader, covered by the runner checks and by report:check on real output.
async function readHtmlData(html) {
  const match = /<template id="playwrightReportBase64">data:application\/zip;base64,([A-Za-z0-9+/=]+)<\/template>/.exec(html);
  if (!match) throw new Error('HTML report has no embedded Playwright data');
  const archive = Buffer.from(match[1], 'base64');
  return new Promise((accept, reject) => {
    zip.yauzl.fromBuffer(archive, { lazyEntries: true }, (error, file) => {
      if (error) {
        reject(error);
        return;
      }
      const entries = new Map();
      file.on('error', reject);
      file.on('end', () => accept(entries));
      file.on('entry', entry => {
        if (!entry.fileName.endsWith('.json')) {
          file.readEntry();
          return;
        }
        file.openReadStream(entry, async (streamError, stream) => {
          try {
            if (streamError) throw streamError;
            const chunks = [];
            for await (const chunk of stream) chunks.push(chunk);
            entries.set(entry.fileName, JSON.parse(Buffer.concat(chunks).toString('utf8')));
            file.readEntry();
          } catch (readError) {
            file.close();
            reject(readError);
          }
        });
      });
      file.readEntry();
    });
  });
}

function* jsonTests(suites) {
  for (const suite of suites) {
    for (const spec of suite.specs ?? []) {
      for (const test of spec.tests) yield { id: spec.id, ...test };
    }
    yield* jsonTests(suite.suites ?? []);
  }
}

async function checkAttachments(entries, htmlPath) {
  let count = 0;
  for (const report of entries.values()) {
    for (const test of report.tests ?? []) {
      for (const attempt of test.results) {
        for (const attachment of attempt.attachments ?? []) {
          if (!attachment.path) continue;
          const path = resolve(htmlPath, attachment.path);
          const local = relative(htmlPath, path);
          requireMatch(local.startsWith('data/'), `Invalid HTML attachment path: ${attachment.path}`);
          const info = await stat(path).catch(() => undefined);
          requireMatch(info?.isFile(), `HTML attachment missing: ${attachment.path}`);
          count++;
        }
      }
    }
  }
  return count;
}

export async function reconcileReport(directory, run, unit) {
  const htmlPath = join(directory, 'html');
  const [rawJson, rawHtml] = await Promise.all([
    readFile(join(directory, 'results.json'), 'utf8'),
    readFile(join(htmlPath, 'index.html'), 'utf8'),
  ]).catch(error => {
    if (error.code === 'ENOENT') throw new Error(`Playwright report missing: ${error.path}`, { cause: error });
    throw error;
  });
  const json = JSON.parse(rawJson);
  const entries = await readHtmlData(rawHtml);
  const html = entries.get('report.json');
  requireMatch(html, 'HTML report.json is missing from the archive');

  const { feature, browser, startedAt, exitCode } = unit;
  requireMatch(new Date(startedAt).toISOString() === startedAt, 'Invalid run start timestamp');
  const operator = `Run by: ${project.studentId}`;
  const runKind = run.mode === 'smoke' ? 'Framework smoke' : 'Functional tests';
  const expected = {
    feature, browser, startedAt, operator, runKind, locale: project.locale,
    runId: run.runId, sourceRevision: run.sourceRevision,
  };
  const title = `${runKind} · ${feature} · ${browser} · ${operator} · ${startedAt}`;
  requireMatch(html.options?.title === title, 'HTML title differs from the run manifest');
  for (const [key, value] of Object.entries(expected)) {
    requireMatch(json.config.metadata[key] === value, `JSON metadata mismatch: ${key}`);
    requireMatch(html.metadata[key] === value, `HTML metadata mismatch: ${key}`);
  }
  requireMatch(html.projectNames.length === 1 && html.projectNames[0] === browser, 'HTML project differs from the run manifest');

  const tests = [...jsonTests(json.suites)];
  const htmlTests = html.files.flatMap(file => file.tests);
  const detailedTests = new Map();
  for (const file of html.files) {
    const details = entries.get(`${file.fileId}.json`);
    requireMatch(details?.fileId === file.fileId, `HTML case details missing: ${file.fileId}`);
    requireMatch(JSON.stringify(details.tests.map(test => test.testId)) ===
      JSON.stringify(file.tests.map(test => test.testId)), `HTML case IDs differ for ${file.fileId}`);
    for (const detail of details.tests) detailedTests.set(detail.testId, detail);
  }
  requireMatch(tests.length > 0 && tests.length === htmlTests.length, 'JSON and HTML case totals differ or are empty');
  requireMatch(run.mode !== 'smoke' || tests.length === 1, 'Expected exactly one smoke case for this feature');
  const htmlById = new Map(htmlTests.map(test => [test.testId, test]));
  const counts = { expected: 0, unexpected: 0, flaky: 0, skipped: 0 };
  const ids = new Set();
  for (const test of tests) {
    requireMatch(test.projectName === browser, 'JSON project differs from the run manifest');
    requireMatch(!ids.has(test.id), `Duplicate case ID: ${test.id}`);
    requireMatch(Object.hasOwn(counts, test.status), `Unknown case status: ${test.status}`);
    ids.add(test.id);
    counts[test.status]++;
    const htmlTest = htmlById.get(test.id);
    requireMatch(htmlTest?.projectName === browser && htmlTest.outcome === test.status &&
      htmlTest.results.length === test.results.length, `HTML case or attempt mismatch: ${test.id}`);
    const detail = detailedTests.get(test.id);
    requireMatch(detail?.projectName === browser && detail.outcome === test.status &&
      detail.results.length === test.results.length, `HTML case detail mismatch: ${test.id}`);
    for (const [index, attempt] of test.results.entries()) {
      const actual = detail.results[index];
      for (const key of ['retry', 'status', 'startTime']) {
        requireMatch(actual[key] === attempt[key], `HTML attempt ${key} mismatch: ${test.id} attempt ${index}`);
      }
    }
  }
  for (const outcome of outcomes) {
    requireMatch(json.stats[outcome] === counts[outcome], `JSON count mismatch: ${outcome}`);
    requireMatch(html.stats[outcome] === counts[outcome], `HTML count mismatch: ${outcome}`);
  }
  requireMatch(html.stats.total === tests.length, 'HTML count mismatch: total');
  requireMatch(exitCode !== 0 || (!counts.unexpected && !json.errors?.length), 'Successful exit conflicts with reported failures');
  if (run.mode === 'smoke' && exitCode === 0) {
    requireMatch(counts.expected === 1 && tests[0].results[0]?.status === 'passed', 'Successful smoke exit lacks a passed attempt');
  }

  const attachmentLinks = await checkAttachments(entries, htmlPath);
  return { title, counts, attachmentLinks, caseIds: [...ids], attempts: tests.reduce((sum, test) => sum + test.results.length, 0) };
}

export function reconcileMatrix(run) {
  const key = ({ feature, browser }) => {
    requireMatch(Object.hasOwn(project.features, feature) && project.browsers.includes(browser), `Unknown run unit: ${feature}/${browser}`);
    return `${feature}/${browser}`;
  };
  const planned = new Set(run.planned.map(key));
  requireMatch(planned.size > 0 && planned.size === run.planned.length, 'Run manifest matrix is empty or duplicated');
  const seen = new Set();
  for (const unit of [...run.results, ...(run.blocked ?? [])]) {
    const id = key(unit);
    requireMatch(planned.has(id) && !seen.has(id), `Unexpected or duplicate run unit: ${id}`);
    seen.add(id);
  }
  return [...planned].filter(id => !seen.has(id));
}
