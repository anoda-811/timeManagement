export type Task = {
  id: string;
  title: string;
  durationSeconds: number;
};

export type TaskBookmark = {
  id: string;
  title: string;
  durationSeconds: number;
};

export type SessionConfig = {
  tasks: Task[];
  loop: boolean;
};
