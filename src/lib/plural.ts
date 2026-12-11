const rules = new Intl.PluralRules('en')

export function pluralize(count: number, singular: string, pluralForm = `${singular}s`) {
  const word = rules.select(count) === 'one' ? singular : pluralForm
  return `${count} ${word}`
}
