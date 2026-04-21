export type Department = {
  id: number;
  name: string;
};

export type Employee = {
  id: number;
  firstName: string;
  lastName: string;
  email: string;
  hireDate: string;
  salary: number;
  departmentId: number;
  department?: Department;
};

export type Paginated<T> = {
  items: T[];
  total: number;
  page: number;
  pageSize: number;
};
