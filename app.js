const people = [
  { name: "示例教育师 A", account: true },
  { name: "示例教育师 B", account: true },
  { name: "示例教育师 C", account: true },
  { name: "示例教育师 D", account: false },
  { name: "示例教育师 E", account: true },
  { name: "示例教育师 F", account: false },
  { name: "示例教育师 G", account: true },
  { name: "示例教育师 H", account: true },
  { name: "示例教育师 I", account: true },
  { name: "示例教育师 J", account: false },
  { name: "示例教育师 K", account: true },
  { name: "示例教育师 L", account: true }
];

const groups = [
  { name: "示例一组", leader: "示例教育师 A", members: ["示例教育师 A", "示例教育师 B", "示例教育师 C"], state: "on" },
  { name: "示例二组", leader: "示例教育师 D", members: ["示例教育师 D", "示例教育师 E", "示例教育师 F"], state: "on" },
  { name: "示例三组", leader: "示例教育师 G", members: ["示例教育师 G", "示例教育师 H"], state: "on" }
];

const pageConfig = {
  card: {
    title: "交接班卡片",
    subtitle: "将原“责任归属”调整为“小组”，新增“责任教育师”。",
    notes: [
      ["展示规则", ["原“责任归属”字段调整为“小组”。", "新增“责任教育师”，展示对象当前责任人。", "小组或责任教育师为空时展示“-”。"]],
      ["数据来源", ["小组来自对象当前所属小组。", "责任教育师来自添加/编辑对象时保存的责任教育师。"]]
    ]
  },
  group: {
    title: "小组配置",
    subtitle: "维护小组、组长、组员；为责任教育师提供选择范围。",
    notes: [
      ["配置规则", ["支持新增、编辑小组。", "小组名称必填，同一范围内不允许重复。", "每个小组需设置 1 名组长。"]],
      ["人员规则", ["责任教育师选择范围为当前小组内人员。", "人员可无平台账号，本页仅演示归属展示规则。", "本期不做小组删除。"]]
    ]
  },
  patient: {
    title: "添加/编辑对象",
    subtitle: "在源头选择小组和责任教育师，避免后续再到卡片上补改。",
    notes: [
      ["选择规则", ["添加对象时选择小组。", "选择小组后，责任教育师默认带出该组组长。", "责任教育师可手动调整，选择范围限于当前小组内人员。"]],
      ["换组规则", ["修改小组时，责任教育师默认重置为新小组组长。", "保存后，交接班卡片展示新的小组和责任教育师。"]]
    ]
  },
  duty: {
    title: "值班名单保留",
    subtitle: "原值班名单继续用于早班、晚班选择，不与小组配置合并。",
    notes: [
      ["保留原因", ["值班名单服务值班场景，小组配置服务归属场景。", "两类配置用途不同，不建议直接合并。"]],
      ["本期范围", ["本期不调整值班名单使用逻辑。", "不删除、不合并原值班名单。"]]
    ]
  }
};

const navButtons = document.querySelectorAll(".nav-btn");
const panels = document.querySelectorAll(".page-panel");
const pageTitle = document.querySelector("#pageTitle");
const pageSubtitle = document.querySelector("#pageSubtitle");
const pageNotes = document.querySelector("#pageNotes");
const groupTable = document.querySelector("#groupTable");
const groupSelect = document.querySelector("#groupSelect");
const teacherSelect = document.querySelector("#teacherSelect");
const cardGroup = document.querySelector("#cardGroup");
const cardTeacher = document.querySelector("#cardTeacher");
const groupModal = document.querySelector("#groupModal");
const dialogTitle = document.querySelector("#dialogTitle");
const dialogGroupName = document.querySelector("#dialogGroupName");
const dialogLeader = document.querySelector("#dialogLeader");
const dialogState = document.querySelector("#dialogState");
const memberBox = document.querySelector("#memberBox");
const toast = document.querySelector("#toast");

let selectedGroup = "示例一组";
let selectedTeacher = "示例教育师 A";
let editingName = "";

function showToast(text) {
  toast.textContent = text;
  toast.classList.add("show");
  window.setTimeout(() => toast.classList.remove("show"), 1500);
}

function getGroup(name) {
  return groups.find((group) => group.name === name) || groups[0];
}

function renderNotes(pageId) {
  pageNotes.innerHTML = pageConfig[pageId].notes.map(([title, items]) => `
    <div class="note-block">
      <h3>${title}</h3>
      <ol>${items.map((item) => `<li>${item}</li>`).join("")}</ol>
    </div>
  `).join("");
}

function switchPage(pageId) {
  navButtons.forEach((button) => button.classList.toggle("active", button.dataset.page === pageId));
  panels.forEach((panel) => panel.classList.toggle("active", panel.id === `page-${pageId}`));
  pageTitle.textContent = pageConfig[pageId].title;
  pageSubtitle.textContent = pageConfig[pageId].subtitle;
  renderNotes(pageId);
}

function renderGroupTable() {
  groupTable.innerHTML = groups.map((group) => `
    <tr>
      <td>${group.name}</td>
      <td>${group.leader}</td>
      <td class="table-members" title="${group.members.join("、")}">${group.members.join("、")}</td>
      <td><span class="${group.state === "on" ? "state-on" : "state-off"}">${group.state === "on" ? "启用" : "停用"}</span></td>
      <td><button class="link-btn" data-edit="${group.name}">编辑</button></td>
    </tr>
  `).join("");
}

function renderPatientSelects(resetTeacher) {
  const availableGroups = groups.filter((group) => group.state === "on");
  groupSelect.innerHTML = availableGroups.map((group) => `<option>${group.name}</option>`).join("");
  groupSelect.value = selectedGroup;
  const group = getGroup(groupSelect.value);
  teacherSelect.innerHTML = group.members.map((member) => `<option>${member}</option>`).join("");
  if (resetTeacher || !group.members.includes(selectedTeacher)) {
    teacherSelect.value = group.leader;
    selectedTeacher = group.leader;
  } else {
    teacherSelect.value = selectedTeacher;
  }
  cardGroup.textContent = selectedGroup;
  cardTeacher.textContent = selectedTeacher;
}

function renderPeopleOptions(selectedLeader, selectedMembers) {
  dialogLeader.innerHTML = people.map((person) => `<option>${person.name}</option>`).join("");
  dialogLeader.value = selectedLeader || people[0].name;
  memberBox.innerHTML = people.map((person) => {
    const checked = selectedMembers.includes(person.name) ? "checked" : "";
    return `
      <label class="member-item">
        <input type="checkbox" value="${person.name}" ${checked}>
        <span>${person.name}</span>
        <em>${person.account ? "有账号" : "无账号"}</em>
      </label>
    `;
  }).join("");
}

function openDialog(name) {
  const group = name ? getGroup(name) : null;
  editingName = group ? group.name : "";
  dialogTitle.textContent = group ? "编辑小组" : "添加小组";
  dialogGroupName.value = group ? group.name : "";
  renderPeopleOptions(group ? group.leader : "示例教育师 A", group ? group.members : ["示例教育师 A"]);
  dialogState.value = group ? group.state : "on";
  groupModal.classList.add("show");
  groupModal.setAttribute("aria-hidden", "false");
}

function closeDialog() {
  groupModal.classList.remove("show");
  groupModal.setAttribute("aria-hidden", "true");
}

function selectedMembers() {
  return Array.from(memberBox.querySelectorAll("input:checked")).map((input) => input.value);
}

function saveGroup() {
  const name = dialogGroupName.value.trim();
  if (!name) {
    showToast("请填写小组名称");
    return;
  }
  if (groups.some((group) => group.name === name && group.name !== editingName)) {
    showToast("小组名称不能重复");
    return;
  }
  const memberSet = new Set(selectedMembers());
  memberSet.add(dialogLeader.value);
  const next = {
    name,
    leader: dialogLeader.value,
    members: Array.from(memberSet),
    state: dialogState.value
  };
  const index = groups.findIndex((group) => group.name === editingName);
  if (index >= 0) {
    groups[index] = next;
    if (selectedGroup === editingName) selectedGroup = next.name;
  } else {
    groups.push(next);
  }
  renderGroupTable();
  renderPatientSelects(false);
  closeDialog();
  showToast("已保存小组");
}

navButtons.forEach((button) => button.addEventListener("click", () => switchPage(button.dataset.page)));

document.querySelectorAll(".seg").forEach((button) => {
  button.addEventListener("click", () => {
    document.querySelectorAll(".seg").forEach((item) => item.classList.remove("active"));
    button.classList.add("active");
    const empty = button.dataset.cardMode === "empty";
    cardGroup.textContent = empty ? "-" : selectedGroup;
    cardTeacher.textContent = empty ? "-" : selectedTeacher;
  });
});

document.querySelector("#openAddGroup").addEventListener("click", () => openDialog(""));

groupTable.addEventListener("click", (event) => {
  const target = event.target.closest("[data-edit]");
  if (target) openDialog(target.dataset.edit);
});

groupSelect.addEventListener("change", () => {
  selectedGroup = groupSelect.value;
  renderPatientSelects(true);
});

teacherSelect.addEventListener("change", () => {
  selectedTeacher = teacherSelect.value;
  cardTeacher.textContent = selectedTeacher;
});

document.querySelector("#savePatient").addEventListener("click", () => {
  selectedGroup = groupSelect.value;
  selectedTeacher = teacherSelect.value;
  cardGroup.textContent = selectedGroup;
  cardTeacher.textContent = selectedTeacher;
  showToast("示例信息已保存");
});

document.querySelector("#closeDialog").addEventListener("click", closeDialog);
document.querySelector("#cancelDialog").addEventListener("click", closeDialog);
document.querySelector("#saveDialog").addEventListener("click", saveGroup);
document.querySelector("#resetBtn").addEventListener("click", () => {
  selectedGroup = "示例一组";
  selectedTeacher = "示例教育师 A";
  renderPatientSelects(false);
  cardGroup.textContent = selectedGroup;
  cardTeacher.textContent = selectedTeacher;
  showToast("已重置演示数据");
});

dialogLeader.addEventListener("change", () => {
  const checkbox = memberBox.querySelector(`input[value="${dialogLeader.value}"]`);
  if (checkbox) checkbox.checked = true;
});

groupModal.addEventListener("click", (event) => {
  if (event.target === groupModal) closeDialog();
});

renderGroupTable();
renderPatientSelects(false);
switchPage("card");
