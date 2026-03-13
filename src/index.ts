import express, { Request, Response } from 'express';
import multer from 'multer';
import ffmpeg from 'fluent-ffmpeg';
import AdmZip from 'adm-zip';
import cors from 'cors';
import path from 'path';
import fs from 'fs';
import os from 'os';

const app = express();
const port = process.env.PORT || 3000;

// Middleware
app.use(cors());
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// Configuración de Multer para uploads
const upload = multer({
  storage: multer.memoryStorage(),
  limits: {
    fileSize: 500 * 1024 * 1024, // 500MB máximo
  },
});

// Directorio temporal
const tempDir = path.join(os.tmpdir(), 'video-frames');

// Interface para la solicitud de extracción de frames
interface ExtractFramesRequest {
  interval?: number; // Intervalo en segundos entre frames (default: 1)
  quality?: number; // Calidad de imagen 1-31 (default: 2, menor es mejor)
  format?: 'jpg' | 'png' | 'webp'; // Formato de imagen (default: webp)
}

// Ruta de salud
app.get('/health', (req: Request, res: Response) => {
  res.json({
    status: 'ok',
    message: 'Video Frames API is running',
    timestamp: new Date().toISOString(),
  });
});

// Ruta principal para extraer frames
app.post(
  '/extract-frames',
  upload.single('video'),
  async (req: Request, res: Response) => {
    try {
      if (!req.file) {
        return res.status(400).json({
          error: 'No se ha proporcionado ningún archivo de video',
        });
      }

      // Obtener parámetros del body
      const { interval = 1, quality = 2, format = 'webp' } = req.body;

      // Validar parámetros
      const frameInterval = Math.max(0.1, Number(interval) || 1);
      const imageQuality = Math.max(1, Math.min(31, Number(quality) || 2));

      if (!['jpg', 'png', 'webp'].includes(format)) {
        return res.status(400).json({
          error: 'Formato inválido. Use jpg, png o webp',
        });
      }

      // Crear directorio temporal
      const sessionDir = path.join(tempDir, Date.now().toString());
      fs.mkdirSync(sessionDir, { recursive: true });

      // Guardar video en archivo temporal
      const videoPath = path.join(sessionDir, 'input.mp4');
      fs.writeFileSync(videoPath, req.file.buffer);

      // Directorio para los frames
      const framesDir = path.join(sessionDir, 'frames');
      fs.mkdirSync(framesDir, { recursive: true });

      console.log(`🎬 Procesando video: ${req.file.originalname}`);
      console.log(`   • Tamaño: ${(req.file.size / 1024 / 1024).toFixed(2)} MB`);
      console.log(`   • Intervalo: ${frameInterval}s`);
      console.log(`   • Calidad: ${imageQuality}`);
      console.log(`   • Formato: ${format}`);

      // Extraer frames usando ffmpeg
      const framePattern = path.join(framesDir, `frame_%06d.${format}`);

      await new Promise<void>((resolve, reject) => {
        ffmpeg(videoPath)
          .output(framePattern)
          .outputOptions([
            `-vf fps=1/${frameInterval}`,
            `-q:v ${imageQuality}`,
          ])
          .on('start', (commandLine) => {
            console.log('🚀 Iniciando extracción de frames...');
          })
          .on('progress', (progress) => {
            if (progress.percent) {
              console.log(`   ⏳ Progreso: ${progress.percent.toFixed(1)}%`);
            }
          })
          .on('end', () => {
            console.log('✅ Extracción completada');
            resolve();
          })
          .on('error', (err) => {
            console.error('❌ Error en ffmpeg:', err);
            reject(err);
          })
          .run();
      });

      // Contar frames extraídos
      const frameFiles = fs.readdirSync(framesDir).filter(f =>
        f.endsWith(`.${format}`)
      );
      const frameCount = frameFiles.length;

      console.log(`📊 Frames extraídos: ${frameCount}`);

      if (frameCount === 0) {
        // Limpiar directorio temporal
        fs.rmSync(sessionDir, { recursive: true, force: true });
        return res.status(400).json({
          error: 'No se pudo extraer ningún frame del video',
        });
      }

      // Crear ZIP con los frames
      console.log('📦 Creando archivo ZIP...');
      const zip = new AdmZip();

      frameFiles.forEach((file, index) => {
        const filePath = path.join(framesDir, file);
        const zipEntryName = `frames/frame_${String(index + 1).padStart(6, '0')}.${format}`;
        zip.addLocalFile(filePath, '', zipEntryName);
      });

      // Agregar archivo de metadatos
      const metadata = {
        originalFilename: req.file.originalname,
        videoSize: req.file.size,
        frameCount,
        frameInterval,
        imageQuality,
        format,
        extractedAt: new Date().toISOString(),
      };
      zip.addFile('metadata.json', Buffer.from(JSON.stringify(metadata, null, 2)));

      // Generar buffer del ZIP
      const zipBuffer = zip.toBuffer();

      // Convertir a base64
      const zipBase64 = zipBuffer.toString('base64');

      console.log(`✅ ZIP creado: ${(zipBuffer.length / 1024 / 1024).toFixed(2)} MB`);

      // Limpiar directorio temporal
      fs.rmSync(sessionDir, { recursive: true, force: true });

      // Responder con el ZIP en base64
      res.json({
        success: true,
        metadata: {
          frameCount,
          format,
          interval: frameInterval,
          quality: imageQuality,
          originalSize: req.file.size,
          zipSize: zipBuffer.length,
        },
        data: zipBase64,
      });
    } catch (error) {
      console.error('❌ Error procesando video:', error);
      res.status(500).json({
        error: 'Error procesando el video',
        message: error instanceof Error ? error.message : 'Unknown error',
      });
    }
  }
);

// Ruta para extraer TODOS los frames (scroll-animation compatible)
app.post(
  '/extract-all-frames',
  upload.single('video'),
  async (req: Request, res: Response) => {
    try {
      if (!req.file) {
        return res.status(400).json({
          error: 'No se ha proporcionado ningún archivo de video',
        });
      }

      // Obtener parámetros del body
      const { quality = 0, format = 'webp' } = req.body;

      // Validar parámetros
      const imageQuality = Math.max(1, Math.min(31, Number(quality) || 0));

      if (!['jpg', 'png', 'webp'].includes(format)) {
        return res.status(400).json({
          error: 'Formato inválido. Use jpg, png o webp',
        });
      }

      // Crear directorio temporal
      const sessionDir = path.join(tempDir, Date.now().toString());
      fs.mkdirSync(sessionDir, { recursive: true });

      // Guardar video en archivo temporal
      const videoPath = path.join(sessionDir, 'input.mp4');
      fs.writeFileSync(videoPath, req.file.buffer);

      // Directorio para los frames
      const framesDir = path.join(sessionDir, 'frames');
      fs.mkdirSync(framesDir, { recursive: true });

      console.log(`🎬 Procesando video (TODOS los frames): ${req.file.originalname}`);
      console.log(`   • Tamaño: ${(req.file.size / 1024 / 1024).toFixed(2)} MB`);
      console.log(`   • Calidad: ${imageQuality}`);
      console.log(`   • Formato: ${format}`);

      // Extraer TODOS los frames usando ffmpeg (vsync 0)
      const framePattern = path.join(framesDir, `frame_%06d.${format}`);

      await new Promise<void>((resolve, reject) => {
        ffmpeg(videoPath)
          .output(framePattern)
          .outputOptions([
            '-vsync 0', // Extraer TODOS los frames, sin dropping
            `-q:v ${imageQuality}`,
          ])
          .on('start', (commandLine) => {
            console.log('🚀 Iniciando extracción de TODOS los frames...');
          })
          .on('progress', (progress) => {
            if (progress.percent) {
              console.log(`   ⏳ Progreso: ${progress.percent.toFixed(1)}%`);
            }
          })
          .on('end', () => {
            console.log('✅ Extracción completada');
            resolve();
          })
          .on('error', (err) => {
            console.error('❌ Error en ffmpeg:', err);
            reject(err);
          })
          .run();
      });

      // Contar frames extraídos
      const frameFiles = fs.readdirSync(framesDir).filter(f =>
        f.endsWith(`.${format}`)
      );
      const frameCount = frameFiles.length;

      console.log(`📊 Frames extraídos: ${frameCount}`);

      if (frameCount === 0) {
        // Limpiar directorio temporal
        fs.rmSync(sessionDir, { recursive: true, force: true });
        return res.status(400).json({
          error: 'No se pudo extraer ningún frame del video',
        });
      }

      // Crear ZIP con los frames (scroll-animation compatible: 4 dígitos)
      console.log('📦 Creando archivo ZIP...');
      const zip = new AdmZip();

      frameFiles.forEach((file, index) => {
        const filePath = path.join(framesDir, file);
        // Usar 4 dígitos en lugar de 6 para scroll-animation
        const zipEntryName = `frames/frame_${String(index + 1).padStart(4, '0')}.${format}`;
        zip.addLocalFile(filePath, '', zipEntryName);
      });

      // Agregar archivo de metadatos (scroll-animation compatible)
      const metadata = {
        videoFile: req.file.originalname,
        resolution: {
          width: null,
          height: null,
        },
        frameRate: null,
        frameCount,
        extractedAt: new Date().toISOString(),
      };
      zip.addFile('metadata.json', Buffer.from(JSON.stringify(metadata, null, 2)));

      // Generar buffer del ZIP
      const zipBuffer = zip.toBuffer();

      // Convertir a base64
      const zipBase64 = zipBuffer.toString('base64');

      console.log(`✅ ZIP creado: ${(zipBuffer.length / 1024 / 1024).toFixed(2)} MB`);

      // Limpiar directorio temporal
      fs.rmSync(sessionDir, { recursive: true, force: true });

      // Responder con el ZIP en base64
      res.json({
        success: true,
        metadata: {
          frameCount,
          format,
          quality: imageQuality,
          originalSize: req.file.size,
          zipSize: zipBuffer.length,
        },
        data: zipBase64,
      });
    } catch (error) {
      console.error('❌ Error procesando video:', error);
      res.status(500).json({
        error: 'Error procesando el video',
        message: error instanceof Error ? error.message : 'Unknown error',
      });
    }
  }
);

// Ruta de documentación
app.get('/', (req: Request, res: Response) => {
  res.json({
    name: 'Video Frames API',
    version: '1.0.0',
    endpoints: {
      health: 'GET /health',
      extractFrames: 'POST /extract-frames',
      extractAllFrames: 'POST /extract-all-frames',
    },
    extractFrames: {
      method: 'POST',
      contentType: 'multipart/form-data',
      description: 'Extrae frames a intervalos específicos',
      body: {
        video: 'File (video MP4) - REQUERIDO',
        interval: 'Number (opcional, default: 1) - Segundos entre frames',
        quality: 'Number (opcional, default: 2) - Calidad 1-31 (menor es mejor)',
        format: 'String (opcional, default: webp) - jpg, png o webp',
      },
      response: {
        success: 'Boolean',
        metadata: {
          frameCount: 'Number',
          format: 'String',
          interval: 'Number',
          quality: 'Number',
          originalSize: 'Number',
          zipSize: 'Number',
        },
        data: 'String (base64 del ZIP)',
      },
    },
    extractAllFrames: {
      method: 'POST',
      contentType: 'multipart/form-data',
      description: 'Extrae TODOS los frames del video (compatible con scroll-animation)',
      body: {
        video: 'File (video MP4) - REQUERIDO',
        quality: 'Number (opcional, default: 0) - Calidad 1-31 (menor es mejor)',
        format: 'String (opcional, default: webp) - jpg, png o webp',
      },
      response: {
        success: 'Boolean',
        metadata: {
          frameCount: 'Number',
          format: 'String',
          quality: 'Number',
          originalSize: 'Number',
          zipSize: 'Number',
        },
        data: 'String (base64 del ZIP)',
      },
    },
  });
});

// Iniciar servidor
app.listen(port, () => {
  console.log('🚀 Video Frames API iniciada');
  console.log(`📍 Puerto: ${port}`);
  console.log(`🌐 Health: http://localhost:${port}/health`);
  console.log(`📖 Docs: http://localhost:${port}/`);
});
