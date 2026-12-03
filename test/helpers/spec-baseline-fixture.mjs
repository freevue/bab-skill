export const specSections = [
  { name: 'Why', content: '이유' },
  { name: 'What', content: '기대 동작' },
  { name: 'How', content: '- [ ] 해결' },
  { name: 'Wiki', content: 'wiki/policy/example.md' },
  { name: 'Acceptance', content: '- AC-01: 결과 확인' },
]

export const specBody = [
  '# Type', '개선', '# Why', '이유', '# What', '기대 동작', '# How', '- [ ] 해결',
  '# Priority', 'P1', '# Wiki', 'wiki/policy/example.md', '# Acceptance', '- AC-01: 결과 확인',
].join('\n')

export const baselineData = {
  version: 1,
  sections: [
    { name: 'Why', sha256: '6445cb23ec9811b5f35a6cf2868b7baf1bb4df26529cf9a63d0965bc26c0cf56' },
    { name: 'What', sha256: 'b32357bfaf60c6b2b086ed5fdc153fdf2b2d1c12808bbd0e0cee57473e4726d0' },
    { name: 'How', sha256: 'a2f87a4631d1982f09b9aa47a0471290a2a64411f1adcae6d3a0d2e143c7a4e6' },
    { name: 'Wiki', sha256: 'db7c561e39c19c1ad0ffc5a036fd957d358edfe00233c4ff18e3231f8ced9152' },
    { name: 'Acceptance', sha256: 'aaea2df8cf636ca1cf6218fbee064f796790fbabab4681618a3f8adbefddeba0' },
  ],
}

export const baselineComment = (data = baselineData) => `<!-- bab-spec-baseline ${JSON.stringify(data)} -->`
export const baselinePolicy = { version: 1, requiredSince: '2026-12-03T00:00:00Z' }
export const beforeAdoption = '2026-12-01T00:00:00Z'
export const afterAdoption = '2026-12-04T00:00:00Z'
export const baselineIssue = (overrides = {}) => ({
  body: specBody,
  createdAt: '2026-11-01T00:00:00Z',
  comments: [{ body: baselineComment() }],
  events: [],
  ...overrides,
})

export const labelEvent = (name, event = 'labeled', createdAt = afterAdoption) => ({
  event, created_at: createdAt, label: { name },
})
