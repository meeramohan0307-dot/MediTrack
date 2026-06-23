import express from 'express';
import path from 'path';
import fs from 'fs';
import { createServer as createViteServer } from 'vite';

// Server state (mimicking a cloud MongoDB datastore)
interface CloudStore {
  profiles: any[];
  vitals: any[];
  medicines: any[];
  medLogs: any[];
  symptoms: any[];
  doctorVisits: any[];
  sosLogs: any[];
}

const cloudDb: CloudStore = {
  profiles: [],
  vitals: [],
  medicines: [],
  medLogs: [],
  symptoms: [],
  doctorVisits: [],
  sosLogs: []
};

async function startServer() {
  const app = express();
  const PORT = 3000;

  // Middleware
  app.use(express.json({ limit: '10mb' }));
  app.use(express.urlencoded({ extended: true, limit: '10mb' }));

  // API Routes
  
  // Health check endpoint
  app.get('/api/health', (req, res) => {
    res.json({
      status: 'healthy',
      service: 'MediTrack Cloud Backend',
      timestamp: new Date().toISOString(),
      database: 'MongoDB Emulator Online'
    });
  });

  // REST API: Synchronization (Receives offline records and upserts them to the database)
  app.post('/api/sync', (req, res) => {
    try {
      const { profile, vitals, medicines, medLogs, symptoms, doctorVisits } = req.body;

      if (profile) {
        const pIdx = cloudDb.profiles.findIndex(p => p.id === profile.id);
        if (pIdx !== -1) cloudDb.profiles[pIdx] = profile;
        else cloudDb.profiles.push(profile);
      }

      const upsertRecords = (incomingList: any[], CloudList: any[]) => {
        if (!incomingList || !Array.isArray(incomingList)) return;
        incomingList.forEach(incomingItem => {
          const idx = CloudList.findIndex(item => item.id === incomingItem.id);
          if (idx !== -1) {
            CloudList[idx] = { ...incomingItem, isSynced: true };
          } else {
            CloudList.push({ ...incomingItem, isSynced: true });
          }
        });
      };

      upsertRecords(vitals, cloudDb.vitals);
      upsertRecords(medicines, cloudDb.medicines);
      upsertRecords(medLogs, cloudDb.medLogs);
      upsertRecords(symptoms, cloudDb.symptoms);
      upsertRecords(doctorVisits, cloudDb.doctorVisits);

      console.log(`[Sync Engine] Upserted records: Vitals(${vitals?.length || 0}), Medicines(${medicines?.length || 0}), Logs(${medLogs?.length || 0})`);

      res.status(200).json({
        status: 'success',
        message: 'Telemetry and treatment schedules synchronized with cloud MongoDB servers.',
        timestamp: new Date().toISOString()
      });
    } catch (error: any) {
      console.error('[Sync Error] Failed to process synchronization package:', error);
      res.status(500).json({
        status: 'error',
        message: 'Could not synchronize. Internal schema mismatch.',
        details: error.message
      });
    }
  });

  // REST API: Emergency SOS Alert Dispatcher
  app.post('/api/emergency/sos', (req, res) => {
    try {
      const { gpsLocation, profile, timestamp } = req.body;
      
      const distressLog = {
        id: `distress_${Date.now()}`,
        gpsLocation: gpsLocation || '37.7749° N, 122.4194° W',
        patient: profile?.name || 'Sarah Jenkins',
        medicalAlerts: profile?.medicalConditions || ['Hypertension', 'Diabetes'],
        bloodGroup: profile?.bloodGroup || 'A+',
        timestamp: timestamp || new Date().toISOString()
      };

      cloudDb.sosLogs.push(distressLog);

      // Log dispatch simulation in server console
      console.log('============= EMERGENCY SOS DISPATCHED =============');
      console.log(`PATIENT   : ${distressLog.patient}`);
      console.log(`LOCATION  : ${distressLog.gpsLocation}`);
      console.log(`VITALS/COND: ${distressLog.medicalAlerts.join(', ')}`);
      console.log(`BLOOD TYPE: ${distressLog.bloodGroup}`);
      console.log('Sending emergency SMS to contacts via Twilio Gateway...');
      console.log(`SMS Sent: "ALERT! MediTrack detected distress. Sarah Jenkins needs medical attention. Last location: ${distressLog.gpsLocation}"`);
      console.log('Email dispatched to clinic and emergency responses...');
      console.log('====================================================');

      res.status(200).json({
        status: 'ok',
        dispatched: true,
        message: `Distress indicators processed. SMS relays and emails dispatched for ${distressLog.patient}.`,
        coordinates: distressLog.gpsLocation,
        timestamp: distressLog.timestamp
      });
    } catch (error: any) {
      res.status(500).json({
        status: 'error',
        message: 'Emergency warning system failed to broadcast.',
        details: error.message
      });
    }
  });



  // Serving Frontend Built Assets & Vite Integration
  if (process.env.NODE_ENV !== 'production') {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.join(process.cwd(), 'dist');
    app.use(express.static(distPath));
    app.get('*', (req, res) => {
      res.sendFile(path.join(distPath, 'index.html'));
    });
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`[MediTrack Node Back-end] Running, monitoring incoming sync packages at http://localhost:${PORT}`);
  });
}

startServer();
