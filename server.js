
const express = require("express");
const helmet = require("helmet");
const compression = require("compression");
const path = require("path");
const { createClient } = require("@supabase/supabase-js");

const app = express();
const PORT = process.env.PORT || 3000;

// Configuração do Supabase
const SUPABASE_URL = process.env.SUPABASE_URL;
const SUPABASE_ANON_KEY = process.env.SUPABASE_ANON_KEY;

let supabase = null;

if (SUPABASE_URL && SUPABASE_ANON_KEY) {
  try {
    supabase = createClient(
      SUPABASE_URL,
      SUPABASE_ANON_KEY,
      {
        auth: {
          persistSession: false,
          autoRefreshToken: false,
          detectSessionInUrl: false
        }
      }
    );

    console.log("Cliente Supabase inicializado.");
  } catch (error) {
    console.error("Erro ao inicializar Supabase:", error.message);
  }
} else {
  console.warn("Variáveis do Supabase não configuradas.");
}

// Segurança e configurações
app.use(helmet({
  contentSecurityPolicy: false
}));

app.use(compression());
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// Verificação do servidor
app.get("/api/health", (req, res) => {
  res.json({
    status: "online",
    project: "Peso Mexicano",
    databaseConfigured: Boolean(supabase)
  });
});

// Teste de acesso real ao banco de dados
app.get("/api/db-check", async (req, res) => {
  if (!supabase) {
    return res.status(503).json({
      status: "not_configured",
      message: "Supabase não configurado no servidor."
    });
  }

  try {
    const { error } = await supabase
      .from("profiles")
      .select("*")
      .limit(1);

    if (error) {
      console.error("Erro no teste do banco:", error.message);

      return res.status(503).json({
        status: "error",
        message: "Não foi possível consultar a tabela profiles."
      });
    }

    return res.json({
      status: "connected",
      database: "Supabase",
      table: "profiles",
      message: "Consulta realizada com sucesso."
    });

  } catch (error) {
    console.error("Falha na conexão:", error.message);

    return res.status(500).json({
      status: "error",
      message: "Falha ao testar o banco de dados."
    });
  }
});

// Arquivos públicos
app.use(express.static(path.join(__dirname, "public")));

// Página principal
app.get("*", (req, res) => {
  res.sendFile(path.join(__dirname, "public", "index.html"));
});

// Inicialização
app.listen(PORT, () => {
  console.log(`Peso Mexicano rodando na porta ${PORT}`);
});
