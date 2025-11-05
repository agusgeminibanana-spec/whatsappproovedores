
import { Router } from 'express';
import { getClient, reinitialize as reinitializeClient, getStatus } from './client.js';
import fs from 'fs';
import path from 'path';

const router = Router();

// Endpoint to get the connection status and QR code
router.get('/status', (req, res) => {
  const status = getStatus();
  res.json(status);
});

// Endpoint to trigger a reinitialization of the WhatsApp client
router.post('/reinitialize', (req, res) => {
  console.log('Manual reinitialization triggered via API.');
  try {
    // Aggressively clean up session directories
    const authDir = path.resolve(process.cwd(), 'auth');
    const legacyAuthDir = path.resolve(process.cwd(), 'auth_info_baileys');

    console.log(`Attempting to remove directory: ${authDir}`);
    fs.rmSync(authDir, { recursive: true, force: true });
    console.log(`Successfully removed directory: ${authDir}`);

    console.log(`Attempting to remove legacy directory: ${legacyAuthDir}`);
    fs.rmSync(legacyAuthDir, { recursive: true, force: true });
    console.log(`Successfully removed legacy directory: ${legacyAuthDir}`);

    res.status(200).json({ message: 'Cleanup successful. Server is restarting.' });

    // Force a server restart to ensure a clean state
    console.log('Forcing process exit to restart server...');
    setTimeout(() => {
      process.exit(1);
    }, 100);

  } catch (error) {
    console.error('Error during reinitialization:', error);
    res.status(500).json({ message: 'Failed to clear session and restart.' });
  }
});

export default router;
