const fs = require("node:fs");
const path = require("node:path");

const tasksFile = path.join(__dirname, "tasks.json");
const intervalMs = 5000;

function checkTasks() {
  let tasks;

  try {
    const content = fs.readFileSync(tasksFile, "utf8");
    tasks = JSON.parse(content);
  } catch (error) {
    console.error(`Unable to read or parse tasks.json: ${error.message}`);
    return;
  }

  if (!Array.isArray(tasks)) {
    console.error("Invalid tasks.json format: expected a JSON array.");
    return;
  }

  const pendingTask = tasks.find(
    (task) => task && typeof task === "object" && task.status === "pending",
  );

  if (!pendingTask) {
    return;
  }

  if (
    typeof pendingTask.action !== "string" ||
    pendingTask.action.trim() === ""
  ) {
    console.error("Invalid pending task: action is missing or empty.");
    return;
  }

  console.log(pendingTask.action.trim());
}

checkTasks();
setInterval(checkTasks, intervalMs);
