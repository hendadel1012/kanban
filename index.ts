const addBtn=document.getElementById('add-task-btn') as HTMLButtonElement
const addTaskBtn=document.getElementById('submit-btn-text') as HTMLButtonElement
const closeBtn=document.getElementById('close-modal-btn') as HTMLButtonElement
const cancelBtn=document.getElementById('cancel-btn') as HTMLButtonElement
const modal=document.getElementById('modal-overlay') as HTMLElement
const form=document.getElementById('task-form') as HTMLFormElement
const titleInput=document.getElementById('task-title') as HTMLInputElement
const descInput=document.getElementById('task-description') as HTMLInputElement
const priorityInput=document.getElementById('task-priority') as HTMLInputElement
const dateInput=document.getElementById('task-due-date') as HTMLInputElement

/////////open & close modal/////////
addBtn.addEventListener('click',function(){
    modal.classList.remove('hidden')
})
closeBtn.onclick=closeModal;
cancelBtn.onclick=closeModal;
 
function closeModal(){
    modal.classList.add('hidden')
    form.reset();
}

//////////////////
let updateId: number | null = null;
let updateColumn: column | null = null;

//////////////////
type column= "todo"|"in-progress"|"completed";

interface Task{
    id:number;
    title:string;
    description:string;
    priority:string;
    date:string;
    createdAt:number;
}

interface Tasks{
    todo:Task[];
    "in-progress":Task[];
    completed:Task[];
}

let tasks:Tasks=
    JSON.parse(localStorage.getItem("tasks")||"null") || {
    todo:[],
    "in-progress":[],
    completed:[]
}

form.addEventListener('submit',function(e:Event){
    e.preventDefault();
    addTask()
})

function getNextId(): number {
    let lastId = Number(localStorage.getItem("lastTaskId")) || 0;
    lastId++;
    localStorage.setItem("lastTaskId", String(lastId));
    return lastId;
}

function timeAgo(timestamp:number):string{
    const seconds = Math.floor((Date.now() - timestamp) / 1000);

    const minutes = Math.floor(seconds / 60);
    const hours = Math.floor(minutes / 60);
    const days = Math.floor(hours / 24);

    if (seconds < 60) return `${seconds}s ago`;
    if (minutes < 60) return `${minutes}m ago`;
    if (hours < 24) return `${hours}h ago`;
    return `${days}d ago`;
}


function addTask(): void {

    if (updateId !== null && updateColumn !== null) {

        const columnTasks = tasks[updateColumn]; 

        const task = columnTasks.find(t => t.id === updateId);

        if (task) {
            task.title = titleInput.value;
            task.description = descInput.value;
            task.priority = priorityInput.value;
            task.date = dateInput.value;
        }

        updateId = null;
        updateColumn = null;
        addTaskBtn.innerText = "Add Task";

    } else {

        const task: Task = {
            id: getNextId(),
            title: titleInput.value,
            description: descInput.value,
            priority: priorityInput.value,
            date: dateInput.value,
            createdAt: Date.now()
        };

        tasks.todo.push(task);
    }

    save();
    closeModal();
    render();
}


function render():void{
    ["todo","in-progress","completed"].forEach(col=>{
        const container=document.getElementById(`tasks-${col}`) as HTMLElement;
        container.innerHTML="";

        const countEl=document.querySelector(`[data-status='${col}'] p`);

        if(countEl)countEl.textContent=`${tasks[col as column].length} Tasks`;

        tasks[col as column].forEach(task=>{
            container.innerHTML+=`
            
            <div
                class="group bg-white rounded-xl p-4 shadow-sm border border-slate-100 hover:shadow-md hover:border-slate-200 transition-all duration-200 ring-2 ring-red-100 border-red-200"
                data-task-id="${task.id}"
              >
                <!-- Top Bar -->
                <div class="flex items-center justify-between mb-3">
                  <div class="flex items-center gap-2">
                    <span class="w-2 h-2 rounded-full bg-slate-300"></span>
                    <span
                      class="text-[10px] font-medium text-slate-400 uppercase tracking-wider"
                      >#${String(task.id).padStart(3, "0")}</span
                    >
                  </div>
                  <div
                    class="flex items-center gap-1 opacity-0 group-hover:opacity-100 transition-opacity"
                  >
                    <button onclick="openEditTask('${col}', ${task.id})"
                      class="edit-btn text-slate-400 hover:text-indigo-500 hover:bg-indigo-50 w-7 h-7 rounded-lg flex items-center justify-center transition-colors"
                      data-task-id="task-1768976206449-fupvo25"
                      title="Edit task"
                    >
                      <i
                        class="fa-solid fa-pen text-xs pointer-events-none"
                      ></i>
                    </button>
                    <button onclick="deleteTask('${col}',${task.id})"
                      class="delete-btn text-slate-400 hover:text-red-500 hover:bg-red-50 w-7 h-7 rounded-lg flex items-center justify-center transition-colors"
                      data-task-id="task-1768976206449-fupvo25"
                      title="Delete task"
                    >
                      <i
                        class="fa-solid fa-trash-can text-xs pointer-events-none"
                      ></i>
                    </button>
                  </div>
                </div>

                <!-- Title -->
                <h3 class="font-semibold text-slate-800 mb-2 leading-snug">
                 ${task.title}
                </h3>

                <!-- Description -->

                <p
                  class="text-slate-500 text-sm mb-4 leading-relaxed line-clamp-2"
                >
                  ${task.description}
                </p>

                <!-- Tags Row -->
                <div class="flex flex-wrap items-center gap-2 mb-4">
                  <!-- Priority Badge -->
                  <span
                    class="bg-blue-50 text-blue-600 text-[10px] font-semibold px-2 py-1 rounded-full flex items-center gap-1.5 uppercase tracking-wide"
                  >
                    <span class="w-1.5 h-1.5 rounded-full bg-blue-500"></span>
                    ${task.priority}
                  </span>

                 
                </div>

                <!-- Meta Info -->
                <div
                  class="flex items-center gap-3 text-xs text-slate-400 pb-3 mb-3 border-b border-slate-100"
                >
                  <div class="flex items-center gap-1.5 text-red-500">
                    <i class="fa-regular fa-calendar"></i>
                    <span>${task.date}</span>
                  </div>

                  <div
                    class="flex items-center gap-1.5"
                    title="....."
                  >
                    <i class="fa-regular fa-clock"></i>
                    <span>${timeAgo(task.createdAt)}</span>
                  </div>
                </div>

                <!-- Action Buttons -->
                <div class="flex flex-wrap gap-2">
                 ${col !=="todo" ? `<button
                    class="status-btn text-[11px] px-3 py-2 rounded-lg font-semibold transition-all duration-200 flex items-center gap-1.5 hover:scale-105 active:scale-95 bg-slate-100 text-slate-700 hover:bg-slate-200" 
                    onclick="moveTask('${col}','todo',${task.id})"
                    data-task-id="${task.id}"
                    data-status="todo"
                  >
                    <i class="fa-solid fa-arrow-rotate-left pointer-events-none"></i>
                    <span class="pointer-events-none">To Do</span>
                  </button>` : ""}

                 ${col !== "in-progress" ?`<button
                    class="status-btn text-[11px] px-3 py-2 rounded-lg font-semibold transition-all duration-200 flex items-center gap-1.5 hover:scale-105 active:scale-95 bg-amber-100 text-amber-700 hover:bg-amber-200"
                    onclick="moveTask('${col}','in-progress',${task.id})"
                    data-task-id="${task.id}"
                    data-status="in-progress"
                  >
                    <i class="fa-solid fa-play pointer-events-none"></i>
                    <span class="pointer-events-none">Progress</span>
                  </button>`:""}

                 ${col !== "completed" ?`<button
                    class="status-btn text-[11px] px-3 py-2 rounded-lg font-semibold transition-all duration-200 flex items-center gap-1.5 hover:scale-105 active:scale-95 bg-emerald-100 text-emerald-700 hover:bg-emerald-200"
                     onclick="moveTask('${col}','completed',${task.id})"
                    data-task-id="${task.id}"
                    data-status="completed"
                  >
                    <i class="fa-solid fa-check pointer-events-none"></i>
                    <span class="pointer-events-none">Complete</span>
                  </button>`:""}
                </div>
              </div>`
        })
    })
}


function moveTask(from:column, to:column, id:number):void{
    const task=tasks[from].find(i=>i.id==id)
    if(!task)return;
    tasks[from]=tasks[from].filter(i=>i.id!==id);
    tasks[to].push(task);
    save(); 
    render();
}

function openEditTask(col: column, id: number): void {

    updateId = id;
    updateColumn = col;

    const task = tasks[col].find(t => t.id === id);
    if (!task) return;

    titleInput.value = task.title;
    descInput.value = task.description;
    priorityInput.value = task.priority;
    dateInput.value = task.date;

    modal.classList.remove('hidden');

    addTaskBtn.innerText = "Save Changes";
}


function deleteTask(column:column, id:number):void{
    const index= tasks[column].findIndex(t=>t.id===id);
    if(index===-1) return;
    tasks[column].splice(index,1);
    save();
    render();
}

function save():void{
    localStorage.setItem("tasks",JSON.stringify(tasks));
}

render();