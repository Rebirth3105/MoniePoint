import express, { Request, Response } from "express";
import path from "path";
import dotenv from "dotenv";
import crypto from "crypto";
import jwt from "jsonwebtoken";

dotenv.config();

const app = express();
const PORT = 3000;

app.use(express.json());

// --- Security Helpers ---

const signHmac = (payload: any, secret: string) => {
  return crypto
    .createHmac("sha256", secret)
    .update(JSON.stringify(payload))
    .digest("hex");
};

const verifyJwt = (token: string) => {
  try {
    return jwt.verify(token, process.env.JWT_SECRET || "default_secret");
  } catch (e) {
    return null;
  }
};

// --- Error Handler Helper ---

const sendError = (res: Response, code: string, message: string, status = 400) => {
  return res.status(status).json({
    status: "error",
    code,
    message,
    timestamp: new Date().toISOString()
  });
};

// --- API Implementation ---

// 1. Wallet Operations
app.post("/api/wallet/create", (req: Request, res: Response) => {
  if (!process.env.MONIEPOINT_API_KEY) return sendError(res, "invalid_api_key", "API key missing", 401);
  
  const { userId, type } = req.body;
  if (!userId) return sendError(res, "invalid_request", "userId is required");

  // Stub implementation
  res.json({
    status: "success",
    data: {
      walletId: `WLT_${crypto.randomBytes(4).toString("hex")}`,
      balance: 0,
      currency: "NGN",
      accountNumber: Math.floor(Math.random() * 9000000000 + 1000000000).toString(),
      type: type || "savings"
    }
  });
});

app.post("/api/wallet/fund", (req: Request, res: Response) => {
  const { walletId, amount, method } = req.body;
  if (!walletId || !amount) return sendError(res, "invalid_request", "Missing required fields");

  res.json({
    status: "success",
    message: "Funding initiated",
    data: { reference: `FUND_${Date.now()}`, status: "pending" }
  });
});

// 2. Transfers
app.post("/api/transfer/bank", (req: Request, res: Response) => {
  const { amount, bankCode, accountNumber, narration } = req.body;
  
  if (!amount || !bankCode || !accountNumber) {
    return sendError(res, "invalid_request", "Missing transfer details");
  }

  // Simulate compliance check
  if (amount > 1000000) {
    return sendError(res, "security_restriction", "Transaction exceeds compliance limit", 403);
  }

  res.json({
    status: "success",
    data: {
      transactionId: `TRF_${crypto.randomBytes(6).toString("hex")}`,
      amount,
      fee: 10,
      status: "processing",
      recipient: { accountNumber, bankCode }
    }
  });
});

app.post("/api/transfer/wallet", (req: Request, res: Response) => {
  const { toWalletId, amount } = req.body;
  if (!toWalletId || !amount) return sendError(res, "invalid_request", "Missing wallet transfer details");

  res.json({
    status: "success",
    data: {
      transactionId: `WTRF_${crypto.randomBytes(6).toString("hex")}`,
      status: "completed"
    }
  });
});

// 3. Verifications
app.post("/api/verify/bvn", (req: Request, res: Response) => {
  const { bvn } = req.body;
  if (!bvn || bvn.length !== 11) return sendError(res, "invalid_request", "Invalid BVN format");

  res.json({
    status: "success",
    data: {
      bvn,
      firstName: "CHINEDU",
      lastName: "OKORO",
      isVerified: true
    }
  });
});

app.post("/api/verify/nin", (req: Request, res: Response) => {
  const { nin } = req.body;
  if (!nin || nin.length !== 11) return sendError(res, "invalid_request", "Invalid NIN format");

  res.json({
    status: "success",
    data: {
      nin,
      status: "verified"
    }
  });
});

// 4. History & Management
app.get("/api/transactions", (req: Request, res: Response) => {
  res.json({
    status: "success",
    data: [
      { id: "1", type: "credit", amount: 5000, date: new Date().toISOString(), status: "completed" },
      { id: "2", type: "debit", amount: 1200, date: new Date().toISOString(), status: "completed" }
    ]
  });
});

app.post("/api/virtual-account", (req: Request, res: Response) => {
  res.json({
    status: "success",
    data: {
      bankName: "Wema Bank",
      accountNumber: "7821034567",
      accountName: "TRUSTBANK USER"
    }
  });
});

app.post("/api/virtual-card", (req: Request, res: Response) => {
  res.json({
    status: "success",
    data: {
      cardId: "CRD_001",
      pan: "5399 **** **** 1234",
      expiry: "12/28",
      status: "active"
    }
  });
});

// 5. Moniepoint Specialized Functions
app.post("/api/pos/bind", (req: Request, res: Response) => {
  const { serialNumber } = req.body;
  if (!serialNumber) return sendError(res, "invalid_request", "Serial number required");
  
  res.json({ status: "success", message: "POS Terminal binding initiated" });
});

app.get("/api/pos/logs", (req: Request, res: Response) => {
  res.json({ status: "success", data: [] });
});

app.get("/api/settlement", (req: Request, res: Response) => {
  res.json({ status: "success", data: { pending: 0, completed: 45000 } });
});

app.post("/api/chargeback", (req: Request, res: Response) => {
  res.json({ status: "success", message: "Chargeback claim filed" });
});

// 6. Webhooks
app.post("/api/webhook/moniepoint", (req: Request, res: Response) => {
  console.log("Moniepoint Webhook Received:", req.body);
  res.sendStatus(200);
});

app.post("/api/webhook/bank", (req: Request, res: Response) => {
  console.log("Bank Webhook Received:", req.body);
  res.sendStatus(200);
});

// --- Vite & Static Asset Handling ---

async function startServer() {
  if (process.env.NODE_ENV !== "production") {
    const { createServer: createViteServer } = await import("vite");
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa",
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.join(process.cwd(), "dist");
    app.use(express.static(distPath));
    app.get("*all", (req, res) => {
      res.sendFile(path.join(distPath, "index.html"));
    });
  }

  app.listen(PORT, "0.0.0.0", () => {
    console.log(`Banking Backend running on http://localhost:${PORT}`);
  });
}

startServer().catch((err) => {
  console.error("Failed to start server:", err);
});
