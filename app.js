class RepairItem {
    constructor(customer, bikeType, repairType, completionDate) {
        this.customer = customer;
        this.bikeType = bikeType;
        this.repairType = repairType;
        this.completionDate = completionDate;
        this.completed = false;
    }

    toggleCompleted() {
        this.completed = !this.completed;
    }
}

function formatDateToGerman(dateStr) {
    if (!dateStr || !dateStr.includes('-')) return dateStr;
    const [year, month, day] = dateStr.split('-');
    return `${day}.${month}.${year}`;
}

function parseDate(dateStr) {
    if (!dateStr) return null;
    if (dateStr.includes('-')) {
        const [year, month, day] = dateStr.split('-');
        return new Date(Date.UTC(parseInt(year), parseInt(month) - 1, parseInt(day)));
    } else if (dateStr.includes('.')) {
        const [day, month, year] = dateStr.split('.');
        return new Date(Date.UTC(parseInt(year), parseInt(month) - 1, parseInt(day)));
    }
    return null;
}

function getDaysRemaining(dateStr) {
    const targetDate = parseDate(dateStr);
    if (!targetDate) return null;
    const today = new Date();
    const todayUTC = Date.UTC(today.getFullYear(), today.getMonth(), today.getDate());
    const targetUTC = targetDate.getTime();
    const diffMs = targetUTC - todayUTC;
    return Math.ceil(diffMs / (1000 * 60 * 60 * 24));
}

function isValidCompletionDate(dateStr) {
    const days = getDaysRemaining(dateStr);
    return days !== null && days >= 0;
}


//  1. APPLICATION STATE

const state = {
    repairs: [
        new RepairItem('Anna', 'Rennrad', 'Bremsen', '2026-07-15'),
        new RepairItem('Milan', 'Mountainbike', 'Reifen', '2026-06-05'),
        new RepairItem('Sara', 'Citybike', 'Schaltung', '2026-06-30'),
        new RepairItem('Luis', 'Rennrad', 'Service', '2026-05-15'),
        new RepairItem('Adam', 'Citybike', 'Service', '2026-06-22'),
    ],
};


//  2. STATE ACCESSORS / MUTATORS

function addNewRepairToState(customer, bikeType, repairType, completionDate) {
    state.repairs.push(new RepairItem(customer, bikeType, repairType, completionDate));
}

function deleteRepairItem(repair) {
    const index = state.repairs.indexOf(repair);
    if (index !== -1) state.repairs.splice(index, 1);
}


//  3. DOM NODE REFERENCES

const customerInput = document.getElementById("kunde-input");
const bikeTypeSelect = document.getElementById("fahrrad-typ");
const repairTypeSelect = document.getElementById("reparatur-typ");
const completionDateInput = document.getElementById("completion-date");
const addButton = document.getElementById("add-order");
const todoList = document.getElementById("todo-list");
const todoListDone = document.getElementById("todo-list-done");



//  4. DOM NODE CREATION FUNCTIONS

function createRepairElement(repair) {
    const element = document.createElement("li");
    element.className = "repair-item";

    const checkbox = document.createElement("input");
    checkbox.type = "checkbox";
    checkbox.checked = repair.completed;
    checkbox.addEventListener("change", () => onRepairStatusChanged(repair));

    const text = document.createElement("span");

    const daysRemaining = getDaysRemaining(repair.completionDate);
    let daysText = "";
    if (daysRemaining !== null) {
        if (daysRemaining > 0) daysText = ` (in ${daysRemaining} Tagen)`;
        else if (daysRemaining === 0) daysText = ` (heute)`;
        else daysText = ` (seit ${-daysRemaining} Tagen überfällig)`;
    }

    const formattedDate = formatDateToGerman(repair.completionDate);
    text.textContent = `${repair.customer} | ${repair.bikeType} | ${repair.repairType} | ${formattedDate}${daysText}`;

    const deleteButton = document.createElement("button");
    deleteButton.textContent = "Löschen";
    deleteButton.addEventListener("click", () => onRepairDelete(repair));

    element.append(checkbox, text, deleteButton);
    return element;
}


//  5. RENDER FUNCTION

function render() {
    const openRepairs = state.repairs.filter(r => !r.completed);
    openRepairs.sort((a, b) => {
        const dateA = parseDate(a.completionDate);
        const dateB = parseDate(b.completionDate);
        return dateA - dateB;
    });

    const doneRepairs = state.repairs.filter(r => r.completed);

    todoList.innerHTML = "";
    todoListDone.innerHTML = "";

    for (let repair of openRepairs) {
        todoList.append(createRepairElement(repair));
    }
    for (let repair of doneRepairs) {
        todoListDone.append(createRepairElement(repair));
    }
}


//  6. EVENT HANDLERS

function onAddButtonPressed() {
    const customer = customerInput.value.trim();
    const bikeType = bikeTypeSelect.value;
    const repairType = repairTypeSelect.value;
    const completionDate = completionDateInput.value;

    if (!customer || !bikeType || !repairType || !completionDate) {
        alert("Bitte alle Felder ausfüllen!");
        return;
    }

    if (!isValidCompletionDate(completionDate)) {
        alert("Das Abhol-Datum muss heute oder in der Zukunft liegen!");
        return;
    }

    addNewRepairToState(customer, bikeType, repairType, completionDate);

    customerInput.value = "";
    bikeTypeSelect.value = "";
    repairTypeSelect.value = "";
    completionDateInput.value = "";

    render();
}

function onRepairStatusChanged(repair) {
    repair.toggleCompleted();
    render();
}

function onRepairDelete(repair) {
    deleteRepairItem(repair);
    render();
}


//  7. INITIALIZATION OF BINDINGS

addButton.addEventListener("click", () => onAddButtonPressed());


//  8. INITIAL RENDERING

render();