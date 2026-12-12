const commitScopesToHumanReadable = {
  build: 'Build system',
  chore: 'Chores',
  ci: 'Continuous integration',
  docs: 'Documentation',
  feat: 'Features',
  fix: 'Bug fixes',
  infra: 'Infrastucture',
  perf: 'Performance',
  refactor: 'Refactoring',
  test: 'Tests',
};

const commitTypesOrder = ['feat', 'fix', 'perf', 'refactor', 'test', 'build', 'ci', 'chore', 'other'];

function getCommitTypeSortIndex(type) {
  return commitTypesOrder.includes(type) ? commitTypesOrder.indexOf(type) : commitTypesOrder.length;
}

function parseCommitLine(commit) {
  const [sha, ...splittedRawMessage] = commit.trim().split(' ');
  const rawMessage = splittedRawMessage.join(' ');
  const { type, scope, subject } = /^(?<type>[^(:]*)(?:\((?<scope>[^)]*)\))?: ?(?<subject>.+)$/.exec(rawMessage)?.groups ?? {};

  return {
    sha: sha.slice(0, 7),
    type: type ?? 'other',
    scope,
    subject: subject ?? rawMessage,
  };
}

function commitSectionsToMarkdown({ type, commits }) {
  return [
    `### ${commitScopesToHumanReadable[type] ?? type.charAt(0).toUpperCase() + type.slice(1).toLowerCase()}`,
    ...commits.map(({ sha, scope, subject }) => ['-', scope ? `**${scope}**:` : '', subject, `(${sha})`].join(' ')),
  ].join('\n');
}

export function rawCommitsToMarkdown({ rawCommits }) {
  const commitsByType = Object.groupBy(rawCommits.trim().split('\n').map(parseCommitLine), ({ type }) => type);

  return Object.entries(commitsByType)
    .map(([type, commits]) => ({ type, commits }))
    .sort((a, b) => getCommitTypeSortIndex(a.type) - getCommitTypeSortIndex(b.type))
    .map(commitSectionsToMarkdown)
    .join('\n\n');
}
