import { supabase } from '../../lib/supabase';

export default async function handler(req, res) {
  if (req.method === 'OPTIONS') return res.status(200).end();

  const { count, error } = await supabase
    .from('alcaldias')
    .select('id', { count: 'exact', head: true });

  if (error) {
    console.error(error);
    return res.status(500).json({ ok: false, base: 'sin conexión' });
  }

  res.status(200).json({ ok: true, base: 'conectada', alcaldias: count });
}
