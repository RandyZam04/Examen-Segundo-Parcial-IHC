// Archivo: index.js
// Lenguaje: JavaScript (Node.js - CommonJS)

require('dotenv').config();
const express = require('express');
const twilio = require('twilio');

const app = express();

// Twilio manda x-www-form-urlencoded por defecto
app.use(express.urlencoded({ extended: false }));
app.use(express.json());

// Memoria simple para "Reservar visita" (solo demo)
const userState = {}; // { "whatsapp:+5939...": { step: "awaiting_name" } }

app.post('/whatsapp', (req, res) => {
  try {
    // Twilio fields típicos:
    // req.body.From -> "whatsapp:+593..."
    // req.body.Body -> texto
    const from = req.body.From;
    const body = (req.body.Body || '').trim();
    const text = body.toLowerCase();

    let response = '';

    // Si el usuario está en flujo de reserva y esperamos nombre
    if (userState[from]?.step === 'awaiting_name') {
      if (text === 'menu') {
        userState[from] = null;
        response = `✅ Cancelado. Escribe *MENU* para ver opciones.`;
      } else {
        userState[from] = null;
        response = `✅ Perfecto, *${body}*. Tu visita quedó *pre-registrada*.
Un asesor te confirmará por este WhatsApp.

Escribe *MENU* para volver.`;
      }
    } else {
      // Menú principal
      if (text === 'hola' || text === 'menu') {
        response = `👋 *Bienvenido a TaurusGym Manta* ¿en qué te podemos ayudar hoy?
Elige una opción:

1️⃣ Planes 
2️⃣ Horarios 
3️⃣ Ubicación 
4️⃣ Reservar visita 
5️⃣ Asesor humano 

Escribe el número o *MENU* para volver.`;
      } else if (text === '1') {
        response = `💳 *Planes disponibles*
- Básico
- Premium
- Pase Diario

Escribe *MENU* para volver.`;
      } else if (text === '2') {
        response = `⏰ *Horarios*
L–V: 05h30 a 22h30
Sáb: 08h00 a 16h00
Dom: 08h00 a 12h00

Escribe *MENU* para volver.`;
      } else if (text === '3') {
        response = `📍 *Ubicación*
https://maps.app.goo.gl/BFSjpVo1S42mL91R9

Escribe *MENU* para volver.`;
      } else if (text === '4') {
        userState[from] = { step: 'awaiting_name' };
        response = `🗓️ *Reservar visita*
Escribe tu *nombre* para registrarlo.

Escribe *MENU* para cancelar.`;
      } else if (text === '5') {
        response = `👤 *Asesor humano*
Un asesor se comunicará contigo en breve.

Escribe *MENU* para volver.`;
      } else {
        response = `❗ No entendí tu mensaje 😊
Escribe *MENU* para ver las opciones.`;
      }
    }

    // Responder a Twilio con TwiML
    const twiml = new twilio.twiml.MessagingResponse();
    twiml.message(response);

    res.type('text/xml').status(200).send(twiml.toString());
  } catch (err) {
    console.error('❌ Error:', err.message);
    res.sendStatus(500);
  }
});

// Servidor
const PORT = process.env.PORT || 3000;
app.listen(PORT, () => console.log(`✅ Servidor activo en puerto ${PORT}`));
