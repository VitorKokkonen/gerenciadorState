const express = require("express");
const cors = require("cors");
const jwt = require("jsonwebtoken");
const cookieParser = require("cookie-parser");

const app = express();

app.use(express.json());
app.use(cookieParser());
app.use(
  cors({
    origin: "http://localhost:5173",
    credentials: true,
  })
);

const ACCESS_SECRET = "access_secret_prefeitura_123";
const REFRESH_SECRET = "refresh_secret_prefeitura_456";

const user = {
  id: 1,
  email: "admin@prefeitura.com",
  password: "123456",
  name: "gerente de software",
};

const validRefreshTokens = new Set();

function generateAccessToken() {
  return jwt.sign(
    {
      id: user.id,
      email: user.email,
      name: user.name,
      role: "software_manager",
    },
    ACCESS_SECRET,
    { expiresIn: "30s" }
  );
}

function generateRefreshToken() {
  return jwt.sign(
    {
      id: user.id,
      email: user.email,
      type: "refresh",
    },
    REFRESH_SECRET,
    { expiresIn: "7d" }
  );
}

function authMiddleware(req, res, next) {
  const authHeader = req.headers.authorization;

  if (!authHeader) {
    return res.status(401).json({ message: "Token não enviado" });
  }

  if (!authHeader.startsWith("Bearer ")) {
    return res.status(401).json({ message: "Formato do token inválido" });
  }

  const token = authHeader.split(" ")[1];

  try {
    const decoded = jwt.verify(token, ACCESS_SECRET);
    req.user = decoded;
    next();
  } catch (error) {
    if (error.name === "TokenExpiredError") {
      return res.status(401).json({ message: "Token expirado" });
    }

    return res.status(401).json({ message: "Token inválido" });
  }
}

app.post("/login", (req, res) => {
  const { email, password } = req.body;

  if (email !== user.email || password !== user.password) {
    return res.status(401).json({ message: "Credenciais inválidas" });
  }

  const accessToken = generateAccessToken();
  const refreshToken = generateRefreshToken();

  validRefreshTokens.add(refreshToken);

  console.log("LOGIN OK");

  return res
    .cookie("refreshToken", refreshToken, {
      httpOnly: true,
      secure: false,
      sameSite: "lax",
      maxAge: 7 * 24 * 60 * 60 * 1000,
    })
    .status(200)
    .json({ accessToken });
});

app.post("/refresh", (req, res) => {
  const refreshToken = req.cookies.refreshToken;

  console.log("REFRESH chamado");

  if (!refreshToken) {
    return res.status(401).json({ message: "Refresh token não enviado" });
  }

  if (!validRefreshTokens.has(refreshToken)) {
    return res.status(401).json({ message: "Refresh token inválido" });
  }

  try {
    const decoded = jwt.verify(refreshToken, REFRESH_SECRET);

    if (decoded.type !== "refresh") {
      return res.status(401).json({ message: "Tipo de token inválido" });
    }

    const newAccessToken = generateAccessToken();

    return res.status(200).json({ accessToken: newAccessToken });
  } catch (error) {
    validRefreshTokens.delete(refreshToken);

    if (error.name === "TokenExpiredError") {
      return res.status(401).json({ message: "Refresh token expirado" });
    }

    return res.status(401).json({ message: "Refresh token inválido" });
  }
});

app.get("/me", authMiddleware, async (req, res) => {
  await new Promise((resolve) => setTimeout(resolve, 2000));

  return res.status(200).json({
    id: user.id,
    email: user.email,
    name: user.name,
  });
});

app.get("/dados-sensiveis", authMiddleware, async (req, res) => {
  const slot = req.query.slot || "único";

  console.log(`DADOS SENSÍVEIS chamado - slot ${slot}`);

  return res.status(200).json({
    protocolo: `LIC-${Math.floor(Math.random() * 10000)}`,
    setor: "Licitações",
    slot,
    status: "acesso autorizado",
    timestamp: new Date().toISOString(),
  });
});

app.post("/logout", (req, res) => {
  const refreshToken = req.cookies.refreshToken;

  if (refreshToken) {
    validRefreshTokens.delete(refreshToken);
  }

  res.clearCookie("refreshToken", {
    httpOnly: true,
    secure: false,
    sameSite: "lax",
  });

  return res.status(200).json({ message: "Logout realizado" });
});

app.listen(3000, () => {
  console.log("Servidor rodando na porta 3000");
});