#!/usr/bin/env node

// Uploads test results to Bitbucket Code Insights by parsing the JUnit XML test results and creating detailed reports with
// annotations for failed tests in Bitbucket pull requests.

import { readFileSync, existsSync } from "node:fs";

const BITBUCKET_ACCESS_TOKEN = process.env.BITBUCKET_ACCESS_TOKEN;
const BITBUCKET_WORKSPACE = process.env.BITBUCKET_WORKSPACE;
const BITBUCKET_REPO_SLUG = process.env.BITBUCKET_REPO_SLUG;
const COMMIT_SHA = process.env.CIRCLE_SHA1;
const BUILD_URL = process.env.CIRCLE_BUILD_URL;

const REQUIRED_ENV_VAR_NAMES = [
  "BITBUCKET_ACCESS_TOKEN",
  "BITBUCKET_WORKSPACE",
  "BITBUCKET_REPO_SLUG",
  "CIRCLE_SHA1",
];

const TEST_SUITES = [
  {
    name: "API",
    path: "apps/api/test-results/junit.xml",
    reportId: "circleci-api-tests",
  },
  {
    name: "Mobile",
    path: "apps/mobile/test-results/junit.xml",
    reportId: "circleci-mobile-tests",
  },
];

function validateEnvironmentVariables() {
  const envVarValues = {
    BITBUCKET_ACCESS_TOKEN,
    BITBUCKET_WORKSPACE,
    BITBUCKET_REPO_SLUG,
    CIRCLE_SHA1: COMMIT_SHA,
  };

  const missingVariables = [];
  for (const varName of REQUIRED_ENV_VAR_NAMES) {
    const value = envVarValues[varName];
    if (!value) {
      missingVariables.push(varName);
    }
  }

  if (missingVariables.length > 0) {
    console.error(
      `Missing required environment variables: ${missingVariables.join(", ")}`
    );
    process.exit(1);
  }
}

// parse the junit xml content returned by the tests and extract the test results
function parseJUnitXml(xmlContent) {
  const result = {
    name: "",
    tests: 0,
    failures: 0,
    errors: 0,
    skipped: 0,
    time: 0,
    testCases: [],
  };

  // extract content within testsuites wrapper if present, for example:
  // <testsuites name="..." tests="10" ...>
  //   <testsuite>...</testsuite>   <-- extracts this inner content
  // </testsuites>
  const testsuitesMatch = xmlContent.match(
    /<testsuites[^>]*>([\s\S]*)<\/testsuites>/
  );
  const suiteContent = testsuitesMatch ? testsuitesMatch[1] : xmlContent;

  // try to get aggregate stats from the testsuites element first, for example:
  // <testsuites tests="10" failures="2" errors="1" time="1.234">
  //                   ^^          ^          ^          ^^^^^
  //                   [1]         [2]        [3]        [4]
  const testsuitesStatsMatch = xmlContent.match(
    /<testsuites[^>]*\s+tests="(\d+)"[^>]*\s+failures="(\d+)"[^>]*\s+errors="(\d+)"[^>]*\s+time="([\d.]+)"/
  );

  // fall back to testsuite element stats, for example:
  // <testsuite name="api.test.ts" tests="5" failures="1" errors="0" skipped="1" time="0.456">
  //                  ^^^^^^^^^^^         ^            ^          ^           ^        ^^^^^
  //                  [1]                [2]          [3]        [4]         [5]       [6]
  const testsuiteStatsMatch = xmlContent.match(
    /<testsuite[^>]*\s+name="([^"]*)"[^>]*\s+tests="(\d+)"[^>]*\s+failures="(\d+)"[^>]*\s+errors="(\d+)"[^>]*(?:\s+skipped="(\d+)")?[^>]*\s+time="([\d.]+)"/
  );

  if (testsuitesStatsMatch) {
    result.tests = Number.parseInt(testsuitesStatsMatch[1], 10);
    result.failures = Number.parseInt(testsuitesStatsMatch[2], 10);
    result.errors = Number.parseInt(testsuitesStatsMatch[3], 10);
    result.time = Number.parseFloat(testsuitesStatsMatch[4]);
  } else if (testsuiteStatsMatch) {
    result.name = testsuiteStatsMatch[1];
    result.tests = Number.parseInt(testsuiteStatsMatch[2], 10);
    result.failures = Number.parseInt(testsuiteStatsMatch[3], 10);
    result.errors = Number.parseInt(testsuiteStatsMatch[4], 10);
    result.skipped = Number.parseInt(testsuiteStatsMatch[5] || "0", 10);
    result.time = Number.parseFloat(testsuiteStatsMatch[6]);
  }

  // try to get name from individual testsuite elements if not found
  if (!result.name) {
    const suiteNameMatch = suiteContent.match(
      /<testsuite[^>]*\s+name="([^"]*)"/
    );
    if (suiteNameMatch) {
      result.name = suiteNameMatch[1];
    }
  }

  result.testCases = parseTestCases(xmlContent);

  // recalculate totals from test cases if we found them but stats were missing
  if (result.testCases.length > 0 && result.tests === 0) {
    result.tests = result.testCases.length;

    let failureCount = 0;
    let errorCount = 0;
    let skippedCount = 0;

    for (const testCase of result.testCases) {
      if (testCase.status === "failed") {
        failureCount += 1;
      } else if (testCase.status === "error") {
        errorCount += 1;
      } else if (testCase.status === "skipped") {
        skippedCount += 1;
      }
    }

    result.failures = failureCount;
    result.errors = errorCount;
    result.skipped = skippedCount;
  }

  return result;
}

// parse the individual testcase elements from the xml content
function parseTestCases(xmlContent) {
  const testCases = [];
  // match individual testcase elements, for example:
  // <testcase name="should return 200" classname="api.test.ts" time="0.123">...</testcase>
  //                 ^^^^^^^^^^^^^^^^^            ^^^^^^^^^^^        ^^^^^   ^^^
  //                 [1]                          [2]                [3]     [4] (inner content)
  const testCaseRegex =
    /<testcase\s+[^>]*name="([^"]*)"[^>]*classname="([^"]*)"[^>]*(?:time="([\d.]+)")?[^>]*(?:\/>|>([\s\S]*?)<\/testcase>)/g;

  let regexMatch = testCaseRegex.exec(xmlContent);
  while (regexMatch !== null) {
    const [, name, classname, time, content] = regexMatch;

    const testCase = {
      name,
      classname,
      time: Number.parseFloat(time || "0"),
      status: "passed",
      failureMessage: null,
      failureType: null,
    };

    if (content) {
      parseTestCaseStatus(testCase, content);
    }

    testCases.push(testCase);
    regexMatch = testCaseRegex.exec(xmlContent);
  }

  return testCases;
}

// parse the status (passed/failed/error/skipped) from the testcase content
function parseTestCaseStatus(testCase, content) {
  // match failure elements, for example:
  // <failure message="expected 200 but got 404" type="AssertionError">stack trace...</failure>
  //                   ^^^^^^^^^^^^^^^^^^^^^^^^        ^^^^^^^^^^^^^^  ^^^^^^^^^^^^^
  //                   [1]                             [2]             [3] (inner content)
  const failureMatch = content.match(
    /<failure[^>]*(?:message="([^"]*)")?[^>]*(?:type="([^"]*)")?[^>]*>([\s\S]*?)<\/failure>/
  );

  // match error elements, for example:
  // <error message="Cannot read property 'x'" type="TypeError">stack trace...</error>
  //                 ^^^^^^^^^^^^^^^^^^^^^^^^        ^^^^^^^^^  ^^^^^^^^^^^^^
  //                 [1]                             [2]        [3] (inner content)
  const errorMatch = content.match(
    /<error[^>]*(?:message="([^"]*)")?[^>]*(?:type="([^"]*)")?[^>]*>([\s\S]*?)<\/error>/
  );
  const skippedMatch = content.match(/<skipped/);

  if (failureMatch) {
    testCase.status = "failed";
    testCase.failureMessage =
      failureMatch[1] || failureMatch[3]?.trim() || "Test failed";
    testCase.failureType = failureMatch[2] || "Failure";
  } else if (errorMatch) {
    testCase.status = "error";
    testCase.failureMessage =
      errorMatch[1] || errorMatch[3]?.trim() || "Test error";
    testCase.failureType = errorMatch[2] || "Error";
  } else if (skippedMatch) {
    testCase.status = "skipped";
  }
}

// convert the junit classname to a file path (best effort)
function convertClassnameToPath(classname, appPrefix) {
  if (classname.includes("/")) {
    return classname;
  }

  let filePath = classname.replace(/\./g, "/");

  const hasExtension =
    filePath.endsWith(".ts") ||
    filePath.endsWith(".js") ||
    filePath.endsWith(".tsx") ||
    filePath.endsWith(".jsx");

  if (!hasExtension) {
    filePath += ".ts";
  }

  if (!filePath.startsWith("apps/")) {
    filePath = `apps/${appPrefix}/${filePath}`;
  }

  return filePath;
}

// send a request to the Bitbucket API
async function sendBitbucketRequest(endpoint, method, body) {
  const apiBase = `https://api.bitbucket.org/2.0/repositories/${BITBUCKET_WORKSPACE}/${BITBUCKET_REPO_SLUG}/commit/${COMMIT_SHA}`;
  const url = `${apiBase}${endpoint}`;

  const response = await fetch(url, {
    method,
    headers: {
      Authorization: `Bearer ${BITBUCKET_ACCESS_TOKEN}`,
      "Content-Type": "application/json",
    },
    body: body ? JSON.stringify(body) : undefined,
  });

  if (!response.ok) {
    const errorText = await response.text();
    throw new Error(`Bitbucket API error (${response.status}): ${errorText}`);
  }

  return response.json().catch(() => ({}));
}

// create or update a report in Bitbucket Code Insights
async function createBitbucketReport(reportId, reportData) {
  console.log(`Creating report: ${reportId}`);
  return sendBitbucketRequest(`/reports/${reportId}`, "PUT", reportData);
}

// create annotations for a report in Bitbucket Code Insights
async function createBitbucketAnnotations(reportId, annotations) {
  if (annotations.length === 0) {
    return;
  }

  console.log(
    `Creating ${annotations.length} annotations for report: ${reportId}`
  );

  // bulk create annotations (up to 100 at a time per API limit)
  const BATCH_SIZE = 100;
  for (
    let startIndex = 0;
    startIndex < annotations.length;
    startIndex += BATCH_SIZE
  ) {
    const batch = annotations.slice(startIndex, startIndex + BATCH_SIZE);
    await sendBitbucketRequest(
      `/reports/${reportId}/annotations`,
      "POST",
      batch
    );
  }
}

// build the report data object for Bitbucket Code Insights
function buildReportData(appName, testResults, passedCount, hasFailed) {
  const failedCount = testResults.failures + testResults.errors;
  const durationMilliseconds = Math.round(testResults.time * 1000);

  const details = hasFailed
    ? `${failedCount} test(s) failed out of ${testResults.tests} total`
    : `All ${testResults.tests} tests passed`;

  const passRate =
    testResults.tests > 0
      ? Math.round((passedCount / testResults.tests) * 100)
      : 100;

  const reportData = {
    title: `${appName} Tests`,
    details,
    report_type: "TEST",
    reporter: "CircleCI",
    result: hasFailed ? "FAILED" : "PASSED",
    data: [
      { title: "Total Tests", type: "NUMBER", value: testResults.tests },
      { title: "Passed", type: "NUMBER", value: passedCount },
      { title: "Failed", type: "NUMBER", value: failedCount },
      { title: "Skipped", type: "NUMBER", value: testResults.skipped },
      { title: "Pass Rate", type: "PERCENTAGE", value: passRate },
      { title: "Duration", type: "DURATION", value: durationMilliseconds },
    ],
  };

  // Add link to CircleCI build if available
  if (BUILD_URL) {
    reportData.data.push({
      title: "CircleCI Build",
      type: "LINK",
      value: { text: "View Build", href: BUILD_URL },
    });
  }

  return reportData;
}

// build annotations for failed tests
function buildFailedTestAnnotations(testCases, reportId, appName) {
  const annotations = [];

  for (let index = 0; index < testCases.length; index += 1) {
    const testCase = testCases[index];
    const isFailedOrError =
      testCase.status === "failed" || testCase.status === "error";

    if (!isFailedOrError) {
      continue;
    }

    const filePath = convertClassnameToPath(
      testCase.classname,
      appName.toLowerCase()
    );
    const summaryMessage = `${testCase.name}: ${
      testCase.failureMessage || "Test failed"
    }`;

    annotations.push({
      external_id: `${reportId}-annotation-${index}`,
      annotation_type: "BUG",
      severity: "HIGH",
      path: filePath,
      summary: summaryMessage.slice(0, 2000),
      details: testCase.failureType
        ? `Type: ${testCase.failureType}`
        : undefined,
    });
  }

  return annotations;
}

// process test results for a single app and upload to Bitbucket
async function processTestSuite(appName, xmlPath, reportId) {
  console.log(`\nProcessing ${appName} test results from: ${xmlPath}`);

  if (!existsSync(xmlPath)) {
    console.log(`  No test results found at ${xmlPath}, skipping...`);
    return null;
  }

  // parse the xml content
  const xmlContent = readFileSync(xmlPath, "utf-8");
  const testResults = parseJUnitXml(xmlContent);

  // calculate summary stats
  const passedCount =
    testResults.tests -
    testResults.failures -
    testResults.errors -
    testResults.skipped;
  const failedCount = testResults.failures + testResults.errors;
  const hasFailed = failedCount > 0;
  const passRate =
    testResults.tests > 0
      ? Math.round((passedCount / testResults.tests) * 100)
      : 100;

  console.log(
    `  Tests: ${testResults.tests}, Passed: ${passedCount}, Failed: ${failedCount}, Skipped: ${testResults.skipped}`
  );
  console.log(
    `  Pass Rate: ${passRate}%, Duration: ${testResults.time.toFixed(2)}s`
  );

  // build and upload the report
  const reportData = buildReportData(
    appName,
    testResults,
    passedCount,
    hasFailed
  );
  await createBitbucketReport(reportId, reportData);

  // build and upload annotations for failed tests
  const annotations = buildFailedTestAnnotations(
    testResults.testCases,
    reportId,
    appName
  );
  await createBitbucketAnnotations(reportId, annotations);

  return {
    appName,
    testResults,
    passedCount,
    hasFailed,
  };
}

async function main() {
  validateEnvironmentVariables();

  console.log("=".repeat(60));
  console.log("Uploading test reports to Bitbucket Code Insights");
  console.log("=".repeat(60));
  console.log(`Workspace: ${BITBUCKET_WORKSPACE}`);
  console.log(`Repository: ${BITBUCKET_REPO_SLUG}`);
  console.log(`Commit: ${COMMIT_SHA}`);

  const processedResults = [];

  for (const suite of TEST_SUITES) {
    try {
      const result = await processTestSuite(
        suite.name,
        suite.path,
        suite.reportId
      );
      if (result) {
        processedResults.push(result);
      }
    } catch (error) {
      console.error(`Error processing ${suite.name} tests:`, error.message);
    }
  }

  console.log(`\n${"=".repeat(60)}`);
  console.log("Summary");
  console.log("=".repeat(60));

  if (processedResults.length === 0) {
    console.log("No test results found to upload.");
  } else {
    for (const result of processedResults) {
      const statusLabel = result.hasFailed ? "FAILED" : "PASSED";
      console.log(
        `${result.appName}: ${statusLabel} (${result.passedCount}/${result.testResults.tests} passed)`
      );
    }
  }

  console.log("\nDone!");
}

main().catch((error) => {
  console.error("Fatal error:", error);
  process.exit(1);
});
