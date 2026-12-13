export const cases = {
  market: {
    type: 'Personal project',
    title: 'MarketPulse',
    description: 'Combining financial news and price volatility to explain market risk.',
    tools: ['Python', 'FinBERT', 'Streamlit'],
    steps: [
      [
        'The question',
        'What happens when the headlines sound positive but prices are unusually volatile? I built MarketPulse to look at both signals for Indian equities.',
      ],
      [
        'Two data pipelines',
        'I scored financial news from NewsAPI with FinBERT and aggregated sentiment by sector. Separately, I calculated rolling volatility, exponentially weighted volatility and trading volume stress using NumPy and pandas.',
      ],
      [
        'Explaining the result',
        'A rule-based engine combines the signals into four risk levels, from low to extreme. The Streamlit dashboard presents the inputs behind the rating so the user can see where the signals agree or diverge.',
      ],
    ],
  },
}
export type CaseKey = keyof typeof cases

export const skills = [
  ['Cloud & infrastructure', 'AWS, Terraform, Linux, Ansible'],
  ['Delivery & observability', 'Docker, Kubernetes, Jenkins, CI/CD, Prometheus, Grafana'],
  ['Software development', 'Python, Java, JavaScript, React, FastAPI, HTML, CSS'],
  ['Data & databases', 'SQL, PostgreSQL, MySQL, PySpark, Hadoop'],
  ['AI & automation', 'NLP, Transformers, RAG, LangChain, MCP'],
]
