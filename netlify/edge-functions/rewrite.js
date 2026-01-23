import fetch from "node-fetch";

export async function handler(event) {
  if (event.httpMethod !== "POST") {
    return { statusCode: 405, body: "Method Not Allowed" };
  }

  try {
    const { reference, email } = JSON.parse(event.body);

    if (!reference || !email) {
      return {
        statusCode: 400,
        body: JSON.stringify({ error: "Missing reference or email" }),
      };
    }

    // 1️⃣ Verify payment with Paystack
    const verifyRes = await fetch(
      `https://api.paystack.co/transaction/verify/${reference}`,
      {
        headers: {
          Authorization: `Bearer ${process.env.PAYSTACK_SECRET_KEY}`,
        },
      }
    );

    const verifyData = await verifyRes.json();

    if (!verifyData.status || verifyData.data.status !== "success") {
      return {
        statusCode: 400,
        body: JSON.stringify({ error: "Payment not successful" }),
      };
    }

    // 2️⃣ Generate access code
    const code = Math.random().toString(36).substring(2, 12).toUpperCase();
    const telegramLink = `https://t.me/micahskinmasterclass_bot?start=${code}`;

    // 3️⃣ Send email (using Netlify email or external service later)
    // For now we RETURN the data instantly

    return {
      statusCode: 200,
      body: JSON.stringify({
        success: true,
        email,
        code,
        telegramLink,
      }),
    };
  } catch (error) {
    return {
      statusCode: 500,
      body: JSON.stringify({ error: error.message }),
    };
  }
}

