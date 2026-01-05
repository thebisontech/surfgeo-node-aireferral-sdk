import type { NextApiRequest, NextApiResponse } from 'next';
import { withsurfgeo } from '@surfgeo/node/nextjs';

async function handler(req: NextApiRequest, res: NextApiResponse) {
  res.status(200).json({ message: 'Hello from Next.js' });
}

export default withsurfgeo(handler, {
  scriptKey: process.env.surfgeo_SCRIPT_KEY!,
});

