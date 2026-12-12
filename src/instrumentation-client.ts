import { config } from "zod";

// A Content-Security-Policy de produção não libera eval. Sem isto, o Zod testa `new Function`
// no primeiro parse do navegador: o erro é tratado, mas a violação aparece no console.
config({ jitless: true });
