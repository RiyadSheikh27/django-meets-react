import { Link } from "react-router";

import axiosInstance from "@/api/axiosInstance";
import Button from "@/components/common/Button";
import { ENDPOINTS } from "@/constants/api";
import { getTaskDetailsPath } from "@/constants/routes";
import { BUTTON_VARIANT } from "@/constants/ui";

const SAMPLE_TASKS = [
  { id: 1, title: "Buy groceries" },
  { id: 2, title: "Finish React lesson 1" },
  { id: 3, title: "Pay electricity bill" },
];

// ---------- সাময়িক: শুধু interceptor পরীক্ষার জন্য ----------
const callApi = async (label) => {
  try {
    const { data } = await axiosInstance.get(ENDPOINTS.TASKS.LIST);
    console.log(`[${label}] সফল`, data);
  } catch (error) {
    console.log(`[${label}] ব্যর্থ, status =`, error.response?.status ?? "no response");
  }
};
const callOnce = () => callApi("single");
const callParallel = () =>
  Promise.all([callApi("A"), callApi("B"), callApi("C")]);
// ---------------------------------------------------------

function TaskListPage() {
  return (
    <div className="space-y-4">
      <h1 className="text-2xl font-bold">My Tasks</h1>

      <div className="flex flex-wrap gap-2 rounded-xl border border-dashed border-line-strong p-3">
        <Button variant={BUTTON_VARIANT.SECONDARY} onClick={callOnce}>
          Call API once
        </Button>
        <Button variant={BUTTON_VARIANT.SECONDARY} onClick={callParallel}>
          Call API 3x parallel
        </Button>
      </div>

      <ul className="divide-y divide-line overflow-hidden rounded-xl border border-line bg-surface shadow-sm">
        {SAMPLE_TASKS.map((task) => (
          <li key={task.id}>
            <Link
              to={getTaskDetailsPath(task.id)}
              className="block px-4 py-3 transition-colors hover:bg-surface-muted focus-visible:outline-hidden focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-brand-500"
            >
              {task.title}
            </Link>
          </li>
        ))}
      </ul>
    </div>
  );
}

export default TaskListPage;