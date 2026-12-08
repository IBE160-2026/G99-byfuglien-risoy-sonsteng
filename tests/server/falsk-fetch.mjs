// Preloaded into the server process by startup.test.ts: replaces fetch, so the real wiring in main.ts and the
// real SDK client run without network. Reports what would have been sent on stderr.
globalThis.fetch = async (url, init) => {
  const body = JSON.parse(String(init.body));
  const nokkel = new Headers(init.headers).get('x-api-key');
  process.stderr.write(`FALSK-FETCH ${JSON.stringify({ url: String(url), nokkel, modell: body.model, system: body.system })}\n`);
  const svar = {
    id: 'msg_fiktiv',
    type: 'message',
    role: 'assistant',
    model: body.model,
    content: [{ type: 'text', text: '{"forslag": []}' }],
    stop_reason: 'end_turn',
    stop_sequence: null,
    usage: { input_tokens: 1, output_tokens: 1 },
  };
  return new Response(JSON.stringify(svar), { status: 200, headers: { 'content-type': 'application/json' } });
};
