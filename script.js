const SUPABASE_URL = "https://bzdeeiqknqpcasdmqyzm.supabase.co";
const SUPABASE_KEY = "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6ImJ6ZGVlaXFrbnFwY2FzZG1xeXptIiwicm9sZSI6ImFub24iLCJpYXQiOjE3Nzg2MDkyMzYsImV4cCI6MjA5NDE4NTIzNn0.rsf9q4gB6F0TvlA1wwFhNVpfLMYix3AAmCxb8tOiG94";

const supabaseClient = supabase.createClient(SUPABASE_URL, SUPABASE_KEY);

async function enviarResposta(status, cor) {
  const nome = document.getElementById("nomeAluno").value.trim();
  const turma = document.getElementById("turmaAluno").value.trim();
  const mensagem = document.getElementById("mensagemAluno");

  if (nome === "" || turma === "") {
    mensagem.style.color = "#dc2626";
    mensagem.textContent = "Preencha seu nome e sua turma antes de enviar.";
    return;
  }

  const { error } = await supabaseClient
    .from("respostas")
    .insert([
      {
        nome: nome,
        turma: turma,
        status: status,
        cor: cor
      }
    ]);

  if (error) {
    mensagem.style.color = "#dc2626";
    mensagem.textContent = "Erro ao enviar. Tente novamente.";
    console.error(error);
    return;
  }

  mensagem.style.color = "#16a34a";
  mensagem.textContent = "Resposta enviada com sucesso. Apenas o professor poderá ver.";

  document.getElementById("nomeAluno").value = "";
  document.getElementById("turmaAluno").value = "";
}

async function loginProfessor() {
  const email = document.getElementById("emailProfessor").value.trim();
  const senha = document.getElementById("senhaProfessor").value.trim();
  const mensagem = document.getElementById("mensagemLogin");

  if (email === "" || senha === "") {
    mensagem.style.color = "#dc2626";
    mensagem.textContent = "Preencha email e senha.";
    return;
  }

  const { data, error } = await supabaseClient.auth.signInWithPassword({
    email: email,
    password: senha
  });

  if (error) {
    mensagem.style.color = "#dc2626";
    mensagem.textContent = "Email ou senha incorretos.";
    console.error(error);
    return;
  }

  mensagem.textContent = "";

  document.getElementById("areaLogin").classList.add("escondido");
  document.getElementById("painelProfessor").classList.remove("escondido");

  carregarRespostas();
}

async function carregarRespostas() {
  const lista = document.getElementById("listaRespostas");

  const { data, error } = await supabaseClient
    .from("respostas")
    .select("*")
    .order("criado_em", { ascending: false });

  if (error) {
    lista.innerHTML = "<p class='vazio'>Erro ao carregar respostas.</p>";
    console.error(error);
    return;
  }

  if (data.length === 0) {
    lista.innerHTML = "<p class='vazio'>Nenhuma resposta enviada ainda.</p>";
  } else {
    lista.innerHTML = "";

    data.forEach(resposta => {
      const item = document.createElement("div");

      item.classList.add("resposta");
      item.classList.add("status-" + resposta.cor);

      const dataFormatada = new Date(resposta.criado_em).toLocaleString("pt-BR");

      item.innerHTML = `
        <strong>${resposta.nome}</strong>
        <span>Turma: ${resposta.turma}</span>
        <span>Status: ${resposta.status}</span>
        <span>Enviado em: ${dataFormatada}</span>
      `;

      lista.appendChild(item);
    });
  }

  atualizarContadores(data);
}

function atualizarContadores(respostas) {
  const verde = respostas.filter(item => item.cor === "verde").length;
  const amarelo = respostas.filter(item => item.cor === "amarelo").length;
  const vermelho = respostas.filter(item => item.cor === "vermelho").length;
  const azul = respostas.filter(item => item.cor === "azul").length;

  document.getElementById("qtdVerde").textContent = verde;
  document.getElementById("qtdAmarelo").textContent = amarelo;
  document.getElementById("qtdVermelho").textContent = vermelho;
  document.getElementById("qtdAzul").textContent = azul;
}

async function limparRespostas() {
  const confirmar = confirm("Deseja apagar todas as respostas da aula?");

  if (!confirmar) {
    return;
  }

  const { error } = await supabaseClient
    .from("respostas")
    .delete()
    .neq("id", 0);

  if (error) {
    alert("Erro ao apagar respostas.");
    console.error(error);
    return;
  }

  carregarRespostas();
}

async function sairProfessor() {
  await supabaseClient.auth.signOut();

  document.getElementById("painelProfessor").classList.add("escondido");
  document.getElementById("areaLogin").classList.remove("escondido");

  document.getElementById("emailProfessor").value = "";
  document.getElementById("senhaProfessor").value = "";
}