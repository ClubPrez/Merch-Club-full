export function createMerchClubQuoteClient(page, request = fetch) {
  return async function submitQuote({ name, email, company, context, message }) {
    const response = await request('/api/contact', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        name: name.trim(),
        email: email.trim(),
        company: company.trim(),
        projectType: 'other',
        topic: 'Catalog quote request',
        source: 'merchclub.com product catalog',
        page,
        submittedAt: new Date().toISOString(),
        message: [message.trim(), context.trim()].filter(Boolean).join('\n\n'),
      }),
    });
    const result = await response.json().catch(() => ({}));
    if (!response.ok || result.ok !== true) throw new Error('Merch Club could not accept the quote request.');
    return { submitted: true, reference: result.reference ?? null };
  };
}
