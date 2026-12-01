const schema = {
  Convenio: [
    { campo: "Nome", tipo: "text", maxLength: 200, obrigatorio: true },
    { campo: "Telefone", tipo: "text", maxLength: 11, obrigatorio: true }
  ],
  Especialidade: [
    { campo: "Nome", tipo: "text", maxLength: 30, obrigatorio: true }
  ],
  Paciente: [
    { campo: "Nome", tipo: "text", maxLength: 255, obrigatorio: true },
    { campo: "Endereco", tipo: "text", maxLength: 200, obrigatorio: true },
    { campo: "DtNascimento", tipo: "date", obrigatorio: true },
    { campo: "Idade", tipo: "number", obrigatorio: true },
    { campo: "Email", tipo: "email", maxLength: 100, obrigatorio: true },
    { campo: "IdConvenio", rotulo: "Nome Convenio", tipo: "select", tabelaRef: "Convenio", obrigatorio: false }
  ],
  Medico: [
    { campo: "Nome", tipo: "text", maxLength: 255, obrigatorio: true },
    { campo: "CRM", tipo: "text", maxLength: 13, obrigatorio: true },
    { campo: "Email", tipo: "email", maxLength: 150, obrigatorio: true },
    { campo: "IdEspecialidade", rotulo: "Nome especialidade", tipo: "select", tabelaRef: "Especialidade", obrigatorio: false }
  ],
  Consulta: [
    { campo: "IdPaciente", rotulo: "Nome paciente", tipo: "select", tabelaRef: "Paciente", obrigatorio: true },
    { campo: "IdMedico", rotulo: "Nome medico", tipo: "select", tabelaRef: "Medico", obrigatorio: true },
    { campo: "DataHoraConsulta", tipo: "datetime-local", obrigatorio: true }
  ]
};

const db = { Convenio: [], Especialidade: [], Paciente: [], Medico: [], Consulta: [] };
let current = "Convenio";

const form = document.getElementById("form");
const fieldsBox = document.getElementById("fields");
const editId = document.getElementById("edit-id");
const btnSubmit = document.getElementById("btn-submit");
const btnCancel = document.getElementById("btn-cancel");
const menuTabelas = document.querySelector(".menu-tabelas");

function simularCrud(operacao, entity, id = null, body = null) {
  const list = db[entity];
  let resultado = null;

  if (operacao === "GET") resultado = [...list];
  if (operacao === "POST") {
    const nextId = list.length ? Math.max(...list.map(r => r.Id)) + 1 : 1;
    resultado = { Id: nextId, ...body };
    list.push(resultado);
  }
  if (operacao === "PUT") {
    const i = list.findIndex(r => r.Id === Number(id));
    if (i > -1) resultado = list[i] = { Id: Number(id), ...body };
  }
  if (operacao === "DELETE") {
    const i = list.findIndex(r => r.Id === Number(id));
    if (i > -1) resultado = list.splice(i, 1)[0];
  }

  return resultado;
}

function renderForm() {
  fieldsBox.innerHTML = schema[current].map(item => {
    const tituloCampo = item.rotulo ?? item.campo;
    const req = item.obrigatorio ? "required" : "";
    let control = `<input id="f-${item.campo}" type="${item.tipo}" ${item.maxLength ? `maxlength="${item.maxLength}"` : ""} ${req}>`;
    if (item.tipo === "select") {
      const opts = db[item.tabelaRef].map(r => `<option value="${r.Id}">${r.Id} - ${r.Nome ?? ""}</option>`).join("");
      control = `<select id="f-${item.campo}" ${req}><option value="">Selecione</option>${opts}</select>`;
    }
    return `<label>${tituloCampo}${control}</label>`;
  }).join("");
}

function renderTable() {
  const cols = schema[current];
  const rows = simularCrud("GET", current);

  document.querySelector("thead").innerHTML =
    `<tr><th>Id</th>${cols.map(c => `<th>${c.rotulo ?? c.campo}</th>`).join("")}<th>Ações</th></tr>`;

  document.querySelector("tbody").innerHTML = rows.map(r => {
    const cells = cols.map(c => {
      let val = r[c.campo];
      if (c.tipo === "select") {
        if (val === null || val === undefined || val === "") {
          val = "-";
        } else {
          const refRow = db[c.tabelaRef].find(item => item.Id === Number(val));
          val = refRow ? `${val} (${refRow.Nome ?? refRow.Id})` : val;
        }
      }
      return `<td>${val}</td>`;
    }).join("");

    return `<tr><td>${r.Id}</td>${cells}<td>
      <button class="edit" onclick="startEdit(${r.Id})">Editar</button>
      <button class="del" onclick="removeRow(${r.Id})">Excluir</button>
    </td></tr>`;
  }).join("");
}

form.addEventListener("submit", e => {
  e.preventDefault();
  const body = {};
  schema[current].forEach(item => {
    const v = document.getElementById(`f-${item.campo}`).value;
    if (item.tipo === "select") {
      body[item.campo] = v === "" ? null : Number(v);
    } else if (item.tipo === "number") {
      body[item.campo] = v === "" ? null : Number(v);
    } else {
      body[item.campo] = v;
    }
  });

  if (editId.value) simularCrud("PUT", current, editId.value, body);
  else simularCrud("POST", current, null, body);

  resetForm();
  renderTable();
});

window.startEdit = id => {
  const row = db[current].find(r => r.Id === id);
  if (!row) return;
  editId.value = row.Id;
  schema[current].forEach(item => {
    document.getElementById(`f-${item.campo}`).value = row[item.campo] ?? "";
  });
  btnSubmit.textContent = "Atualizar";
  btnCancel.hidden = false;
};

window.removeRow = id => {
  simularCrud("DELETE", current, id);
  renderTable();
};

function resetForm() {
  editId.value = "";
  form.reset();
  btnSubmit.textContent = "Salvar";
  btnCancel.hidden = true;
}

btnCancel.addEventListener("click", resetForm);

menuTabelas.addEventListener("click", e => {
  const btn = e.target.closest("button");
  if (!btn) return;
  menuTabelas.querySelectorAll("button").forEach(b => b.classList.remove("ativa"));
  btn.classList.add("ativa");
  current = btn.dataset.entity;
  resetForm();
  renderForm();
  renderTable();
});

renderForm();
renderTable();