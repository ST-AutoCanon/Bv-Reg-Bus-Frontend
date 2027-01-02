import {
  isVisible,
  type FormValues,
  type VisibilityRule,
} from "../utils/visibility";

import {
  Building2,
  Factory,
  Bus,
  Weight,
  CircleGauge,
  FileText,
  Bell,
  Settings,
  Building,
  Warehouse,
  Disc3,
  Cog,
  Construction,
  PenTool,
  BookText,
    BriefcaseBusiness,
} from "lucide-react";

type Category = {
  id: string;
  name: string;
  visibility?: VisibilityRule | VisibilityRule[];
};

type SidebarProps = {
  categories: Category[];
  selectedCategory: number;
  values: FormValues;
  onCategoryChange: (index: number) => void;
  collapsed: boolean;
};

const getCategoryIcon = (name: string) => {
  const value = name.trim().toLowerCase();

  if (value.includes("plant")) return Factory;
  if (value.includes("manufacturer")) return Building2;
    if (value.includes("company")) return BriefcaseBusiness;
  if (value.includes("vehicle")) return Bus;
  if (value.includes("weighment")) return Weight;
  if (value.includes("tyre")) return Disc3;
  if (value.includes("wheel rim")) return Cog;
  if (value.includes("seal")) return PenTool;
    if (value.includes("abbreviation")) return BookText;

  return FileText;
};

const Sidebar = ({
  categories,
  selectedCategory,
  values,
  onCategoryChange,
  collapsed,
}: SidebarProps) => {
  const visibleCategories = categories
  .map((category, originalIndex) => ({
    category,
    originalIndex,
  }))
  .filter(
    ({ category }) =>
      isVisible(category.visibility, values) &&
      category.name.trim().toLowerCase() !==
        "manufacturer plant details"
  );

  

  return (
    <aside
      className={`
    flex h-full min-h-0 shrink-0 flex-col
    overflow-x-hidden overflow-y-auto
    bg-[#263B3D]
border-r border-[#D5E1DC]
    transition-all duration-300 ease-in-out
    ${collapsed ? "w-[76px]" : "w-[300px]"}
  `}
    >
      <nav className="flex flex-col pt-2">
        {visibleCategories.map(({ category, originalIndex }) => {
          const Icon = getCategoryIcon(category.name);
          const isSelected = selectedCategory === originalIndex;

          return (
            <button
              key={category.id}
              type="button"
              onClick={() => onCategoryChange(originalIndex)}
              className={`
  flex min-h-[52px] w-full items-center
  ${collapsed ? "justify-center px-0" : "gap-4 px-6"}
  py-3 text-left text-sm font-medium
  transition-colors duration-200
 ${isSelected
  ? "bg-[#205F8F] text-white"
  : "bg-transparent text-white hover:bg-[#23658F]"
}
`}
            >
              <Icon
                size={21}
                strokeWidth={2}
                className="shrink-0"
              />

              {!collapsed && (
                <span className="whitespace-nowrap">
                  {category.name}
                </span>
              )}
            </button>
          );
        })}

        

      </nav>
    </aside>
  );
};

export default Sidebar;