
import {
  isVisible,
  type FormValues,
  type VisibilityRule,
} from "../utils/visibility";

import { useState, useEffect, useRef, Fragment } from "react";
import infoIcon from "../../../../assets/images/infoicon.png";

type FieldOption = {
  label: string;
  value: string;
  displayOrder: number;
  isActive?: boolean;
};

type Field = {
  id: string;
  name: string;
  label: string;
  type:
  | "text"
  | "number"
  | "date"
  | "email"
  | "dropdown"
  | "select"
  | "radio"
  | "checkbox"
  | "textarea"
  | "heading"
  | "subheading";
  shortLabel?: string;
  placeholder?: string;
  prefix?: string;
  suggestionFrom?: string;
  infoImages?: string[];
  isRequired: boolean;
  options?: FieldOption[];
  clauseNumber?: string;
  tables?: string[];
  infodata?: string;
  validation?: {
    minLength?: number;
    maxLength?: number;
    email?: boolean;
    [key: string]: unknown;
  };
  visibility?: VisibilityRule | VisibilityRule[];
};

type Variant = {
  id: string;
  label: string;
};

type FormFieldsProps = {
  fields: Field[];
  variantconfig: Variant[];
  wdVariants: Variant[];
  values: FormValues;
  suggestions?: Record<string, string | number | boolean>;
  onChange: (
    name: string,
    value: string | boolean | number
  ) => void;
  fieldErrors?: Record<string, string>;
};

// Backend image URL
const getInfoImageUrl = (imagePath: string): string => {
  return `${process.env.PUBLIC_URL}/${imagePath.replace(/^\/+/, "")}`;
};


const InfoIcon = ({
  field,
  showAlways = false,
}: {
  field?: Field;
  showAlways?: boolean;
}) => {
  const hasInfo = Boolean(
    field?.infodata?.trim() ||
    field?.infoImages?.length ||
    field?.placeholder?.trim()
  );

  if (!field || (!hasInfo && !showAlways)) {
    return null;
  }

  return (
    <div className="group relative inline-flex items-center shrink-0">
      <img
        src={infoIcon}
        alt="Info"
        tabIndex={0}
        className="h-4 w-4 cursor-pointer"
      />

      {hasInfo && (
        <div
          className="
            invisible opacity-0
            group-hover:visible group-hover:opacity-100
            group-focus-within:visible group-focus-within:opacity-100
            absolute left-0 top-full z-[1000] mt-2
            w-max max-w-[320px]
            rounded-md bg-gray-800 px-3 py-2
            shadow-xl transition-opacity duration-200
          "
        >
          {(field.infodata || field.placeholder) && (
            <p className="mb-2 text-xs leading-5 text-white">
              {field.infodata || field.placeholder}
            </p>
          )}

          {field.infoImages?.map((image, index) => (
            <img
              key={`${image}-${index}`}
              src={getInfoImageUrl(image)}
              alt={`Information ${index + 1}`}
              className="mb-2 h-auto w-full rounded-md object-contain"
            />
          ))}
        </div>
      )}
    </div>
  );
};



const FormFields = ({
  fields,
  values,
  variantconfig,
  wdVariants,
  suggestions = {},
  onChange,
  fieldErrors = {},
}: FormFieldsProps) => {
  const visibleFields = fields.filter((field) =>
    isVisible(field.visibility, values)
  );
  console.log(
    "SHORT LABEL:",
    fields.find((f) => f.name === "tyreTypeSpecifications")
  );

  // Backend technology variants
  const technologyVariants = Array.isArray(variantconfig)
    ? variantconfig
    : [];

  // Backend weighment variants
  const weighmentVariants = Array.isArray(wdVariants)
    ? wdVariants
    : [];

  const technologyFieldNames = [
    "regenerativeBraking",
    "startStopSystem",
    "tyrePressureMonitoringSystem",
    "sixOrMoreSpeedTransmission",
    "anyOtherTechnology",
  ];

  const technologyFields = visibleFields.filter((field) =>
    technologyFieldNames.includes(field.name)
  );

  const weighmentFieldNames = [
    "weights",
    "vehicleKerbWeight",
    "frontAxle1Weight",
    "frontAxle2Weight",
    "rearAxleWeight",
  ];

  const weighmentFields = visibleFields.filter((field) =>
    weighmentFieldNames.includes(field.name)
  );

  const inflationPressureFieldNames = [
    "tyreInflationPressureUnladen",
    "tyreUnladenPressureFront",
    "tyreUnladenPressureRear",
    "tyreUnladenPressureOther",
    "tyreInflationPressureLaden",
    "tyreLadenPressureFront",
    "tyreLadenPressureRear",
    "tyreLadenPressureOther",
  ];

  const wheelRimFieldNames = [
    "wheelRimFront",
    "wheelRimFrontMake",
    "wheelRimFrontBisLicense",
    "wheelRimFrontSupplierPartNumber",
    "wheelRimFrontSize",
    "wheelRimFrontType",

    "wheelRimRear",
    "wheelRimRearMake",
    "wheelRimRearBisLicense",
    "wheelRimRearSupplierPartNumber",
    "wheelRimRearSize",
    "wheelRimRearType",

    "wheelRimSpare",
    "wheelRimSpareMake",
    "wheelRimSpareBisLicense",
    "wheelRimSpareSupplierPartNumber",
    "wheelRimSpareSize",
    "wheelRimSpareType",
  ];

  const tyreSpecificationFieldNames = [
    "tyreSpeedIndex",
    "tyreSpeedIndexFront",
    "tyreSpeedIndexRear",
    "tyreSpeedIndexSpare",

    "tyreLoadIndexRating",
    "tyreLoadIndexFront",
    "tyreLoadIndexRear",
    "tyreLoadIndexSpare",

    "tyreTypeSelection",
    "tyreTypeFront",
    "tyreTypeRear",
    "tyreTypeSpare",
  ];

  const normalFields = visibleFields.filter((field) => {
    const isWheelRimHeading =
      (field.type === "heading" || field.type === "subheading") &&
      field.label?.toLowerCase().includes("wheel rim");

    return (
      !technologyFieldNames.includes(field.name) &&
      !weighmentFieldNames.includes(field.name) &&
      !inflationPressureFieldNames.includes(field.name) &&
      !wheelRimFieldNames.includes(field.name) &&
      !tyreSpecificationFieldNames.includes(field.name) &&
      !isWheelRimHeading
    );
  });
  const vdsSequenceSuffixes = [
    "Fourth",
    "Fifth",
    "Sixth",
    "Seventh",
    "Eighth",
    "Ninth",
    "Tenth",
    "Eleventh",
  ];

  const getVdsSequenceSuffix = (name: string) => {
    return vdsSequenceSuffixes.find(
      (suffix) => name === `vdsSequenceNumber${suffix}`
    );
  };

  const isVdsSequenceField = (name: string) => {
    return /^(vdsSequenceNumber|vds|vdsType|value)(Fourth|Fifth|Sixth|Seventh|Eighth|Ninth|Tenth|Eleventh)$/.test(
      name
    );
  };


  const [selectedImages, setSelectedImages] =
    useState<string[] | null>(null);
  const [editedFields, setEditedFields] = useState<string[]>([]);
  const [manuallyEditedPressureFields, setManuallyEditedPressureFields] =
    useState<string[]>([]);
  const manuallyEditedWheelRimFieldsRef = useRef<Set<string>>(
  new Set()
);
const initializedWheelRimGroupsRef = useRef<Set<string>>(new Set());

  console.log("[FORMFIELDS BACKEND VARIANT CONFIG]", {
    vehicleVariants: technologyVariants,
    vehicleVariantCount: technologyVariants.length,
    wdVariants: weighmentVariants,
    wdVariantCount: weighmentVariants.length,
  });

  console.log("[FORMFIELDS VISIBILITY CHECK]", {
    receivedCount: fields.length,
    visibleCount: visibleFields.length,
    receivedNames: fields.map((field) => field.name),
    visibleNames: visibleFields.map((field) => field.name),
    values,
  });

  console.log(
    "MODEL DROPDOWN VALUE:",
    values.nameOfModelAndVariants
  );

  console.table(
    fields
      .filter((field) =>
        [
          "modelName1",
          "variantName1",
          "modelName2",
          "variantName2",
          "referAnnexureA",
        ].includes(field.name)
      )
      .map((field) => ({
        name: field.name,
        visibility: field.visibility,
        selectedValue: values.nameOfModelAndVariants,
        isVisible: isVisible(field.visibility, values),
      }))
  );
  console.log("SUGGESTIONS RECEIVED:", suggestions);
  console.log("CURRENT FORM VALUES:", values);

  const inputClass =
    "block w-full min-w-0 rounded-lg border border-gray-300 bg-white px-3 py-3 text-sm leading-5 text-gray-800 placeholder:text-gray-400 placeholder:opacity-100 outline-none transition-colors focus:border-blue-500 focus:ring-2 focus:ring-blue-100";


  const getFieldValue = (field: Field) => {
    return values[field.name] ?? "";
  };
  const hasOtherOption = (field: Field) =>
    field.options?.some(
      (option) =>
        ["other", "others"].includes(option.value.trim().toLowerCase()) ||
        ["other", "others"].includes(option.label.trim().toLowerCase())
    ) ?? false;

  const isOtherSelected = (value: unknown) =>
    ["other", "others"].includes(String(value ?? "").trim().toLowerCase());

  const getOtherFieldName = (fieldName: string) =>
    `${fieldName}Other`;


  const getFieldClass = (fieldName: string, extraClass = "") => {
    return `${inputClass} ${fieldErrors[fieldName] ? "border-red-500 focus:border-red-500 focus:ring-red-100" : ""} ${extraClass}`;
  };
  // Dynamically read validation rules from backend JSON
  const getValidationProps = (field: Field) => {
    const validation = field.validation ?? {};

    return {
      minLength:
        typeof validation.minLength === "number"
          ? validation.minLength
          : undefined,

      maxLength:
        typeof validation.maxLength === "number"
          ? validation.maxLength
          : undefined,
    };
  };

  // Reusable input value conversion
  const getInputValue = (
    field: Field,
    inputValue: string
  ): string | number => {
    if (field.type === "number") {
      return inputValue === "" ? "" : Number(inputValue);
    }

    return inputValue;
  };


  const getShortLabel = (field: Field) => {
    return field.shortLabel || field.label;
  };

  const getTableInfoField = (...fieldNames: string[]): Field | undefined => {
    const matchingFields = visibleFields.filter((field) =>
      fieldNames.includes(field.name)
    );

    // Prefer the field that actually contains information.
    return (
      matchingFields.find(
        (field) =>
          field.infodata?.trim() ||
          field.infoImages?.length ||
          field.placeholder?.trim()
      ) || matchingFields[0]
    );
  };


  const renderInflationPressureTable = () => {
    const getValue = (name: string) =>
      values[name] ?? "";



    const renderPressureInput = (
      fieldName: string,
      pairedFieldName: string,
      placeholder: string
    ) => {
      const unit = fieldName.toLowerCase().includes("unladen")
        ? String(values.tyreInflationPressureUnladenUnit ?? "")
        : String(values.tyreInflationPressureLadenUnit ?? "");

      return (
        <div className="relative w-full">
          <input
            type="text"
            inputMode="decimal"
            value={String(getValue(fieldName))}
            placeholder={placeholder}
            onChange={(event) => {
              const inputValue = event.target.value;

              if (
                inputValue !== "" &&
                !/^\d*\.?\d*$/.test(inputValue)
              ) {
                return;
              }

              // Mark the field currently being edited by the user.
              setManuallyEditedPressureFields((prev) =>
                prev.includes(fieldName)
                  ? prev
                  : [...prev, fieldName]
              );

              // Always update the field being edited.
              onChange(fieldName, inputValue);

              // Automatically reflect the value only while
              // the paired field has not been manually edited.
              if (!manuallyEditedPressureFields.includes(pairedFieldName)) {
                onChange(pairedFieldName, inputValue);
              }
            }}
            className={getFieldClass(
              fieldName,
              `h-11 w-full min-w-0 text-xs sm:text-sm ${unit ? "pr-16 sm:pr-20" : ""}`
            )}
          />

          {unit && (
            <span className="pointer-events-none absolute right-2 top-1/2 -translate-y-1/2 whitespace-nowrap text-xs font-medium text-gray-600 sm:right-3 sm:text-sm">
              {unit}
            </span>
          )}
        </div>
      );
    };
    const units = ["kg/cm2", "kPa", "psi"];

    return (
      <div className="col-span-full w-full space-y-5">

        {/* Unladen and Laden unit selection */}
        <div className="grid grid-cols-1 gap-4 md:grid-cols-2">

          <div>
            <label className="mb-2 block text-sm font-semibold text-gray-700">
              Unladen Pressure Unit
            </label>

            <select
              value={String(values.tyreInflationPressureUnladenUnit ?? "")}
              onChange={(event) =>
                onChange("tyreInflationPressureUnladenUnit", event.target.value)
              }
              className={getFieldClass("tyreInflationPressureUnit", "h-11")}
            >
              <option value="" disabled hidden>
                Select Unit
              </option>

              {units.map((unit) => (
                <option key={unit} value={unit}>
                  {unit}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label className="mb-2 block text-sm font-semibold text-gray-700">
              Laden Pressure Unit
            </label>

            <select
              value={String(values.tyreInflationPressureLadenUnit ?? "")}
              onChange={(event) =>
                onChange("tyreInflationPressureLadenUnit", event.target.value)
              }
              className={getFieldClass("tyreInflationPressureUnit", "h-11")}
            >
              <option value="" disabled hidden>
                Select Unit
              </option>

              {units.map((unit) => (
                <option key={unit} value={unit}>
                  {unit}
                </option>
              ))}
            </select>
          </div>
        </div>

        {/* Combined pressure table */}
        <div className="w-full min-w-0 max-w-full overflow-x-clip">
          <table className="w-full min-w-0 max-w-full table-fixed border-collapse border border-gray-300">
            <colgroup>
              <col style={{ width: "20%" }} />
              <col style={{ width: "40%" }} />
              <col style={{ width: "40%" }} />
            </colgroup>

            <thead>
              <tr className="bg-gray-100">
                <th className="border border-gray-300 px-2 py-3 text-left text-xs font-semibold sm:px-3 sm:text-sm">
                  Position
                </th>

                <th className="border border-gray-300 px-2 py-3 text-left text-xs font-semibold sm:px-3 sm:text-sm">
                  Unladen
                </th>

                <th className="border border-gray-300 px-2 py-3 text-left text-xs font-semibold sm:px-3 sm:text-sm">
                  Laden
                </th>
              </tr>
            </thead>

            <tbody>
              {[
                {
                  label: "Front",
                  unladen: "tyreUnladenPressureFront",
                  laden: "tyreLadenPressureFront",
                },
                {
                  label: "Rear",
                  unladen: "tyreUnladenPressureRear",
                  laden: "tyreLadenPressureRear",
                },
                {
                  label: "Other",
                  unladen: "tyreUnladenPressureOther",
                  laden: "tyreLadenPressureOther",
                },
              ].map((row) => (
                <tr key={row.label}>
                  <td className="border border-gray-300 px-2 py-3 text-xs font-medium text-gray-700 sm:px-3 sm:text-sm">
                    <div className="flex min-w-0 flex-wrap items-center gap-1 sm:gap-2">
                      <span>{row.label}</span>

                      <InfoIcon
                        field={getTableInfoField(row.unladen, row.laden)}
                        showAlways
                      />
                    </div>
                  </td>

                  <td className="min-w-0 border border-gray-300 px-2 py-3 sm:px-3">
                    {renderPressureInput(
                      row.unladen,
                      row.laden,
                      "Enter pressure"
                    )}
                  </td>

                  <td className="min-w-0 border border-gray-300 px-2 py-3 sm:px-3">
                    {renderPressureInput(
                      row.laden,
                      row.unladen,
                      "Enter pressure"
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    );
  };


  // Normal field rendering
  const renderField = (field: Field) => {
    const value = getFieldValue(field);

    // Main heading
    if (field.type === "heading") {
      return (
        <div className="col-span-full mb-2">
          <h3 className="text-lg font-bold text-gray-800">
            <span title={field.label} >
              {getShortLabel(field)}
            </span>
          </h3>
        </div>
      );
    }

    // Subheading
    if (field.type === "subheading") {
      return (
        <div className="col-span-full mb-1">
          <h4 className="text-base font-semibold text-gray-700">
            <span title={field.label} >
              {getShortLabel(field)}
            </span>
          </h4>
        </div>
      );
    }
    const validationProps = getValidationProps(field);
    const placeholder = fieldErrors[field.name] || field.placeholder || "";
    if (field.type === "textarea") {
      return (
        <div className="relative w-full">
          {field.prefix && (
            <span className="absolute left-3 top-3 text-sm text-gray-700">
              {field.prefix}
            </span>
          )}

          <textarea
            value={String(value)}
            placeholder={placeholder}
            required={field.isRequired}
            {...validationProps}
            onChange={(event) => {
              setEditedFields((prev) =>
                prev.includes(field.name)
                  ? prev
                  : [...prev, field.name]
              );

              onChange(
                field.name,
                getInputValue(field, event.target.value)
              );
            }}
            className={getFieldClass(
              field.name,
              field.prefix
                ? "min-h-28 resize-y pl-14"
                : "min-h-28 resize-y"
            )}
          />
        </div>
      );
    }

    if (field.type === "dropdown" || field.type === "select") {
      const showOtherInput =
        hasOtherOption(field) && isOtherSelected(value);

      const otherFieldName = getOtherFieldName(field.name);

      return (
        <div className="space-y-3">
          <select
            value={String(value ?? "")}
            required={field.isRequired}
            onChange={(event) => {
              onChange(field.name, event.target.value);
            }}
            className={getFieldClass(field.name, "h-11")}
          >
            {/* Placeholder shown initially, hidden from the options list */}
            <option value="" disabled hidden>
              {field.placeholder || `Select ${field.label}`}
            </option>

            {[...(field.options ?? [])]
              .sort((a, b) => a.displayOrder - b.displayOrder)
              .map((option) => (
                <option
                  key={option.value}
                  value={option.value}
                  disabled={option.isActive === false}
                >
                  {option.label}
                </option>
              ))}
          </select>
          {showOtherInput && (
            <input
              type="text"
              value={String(values[otherFieldName] ?? "")}
              placeholder={`Please specify ${field.label}`}
              onChange={(event) =>
                onChange(otherFieldName, event.target.value)
              }
              className={getFieldClass(otherFieldName, "h-11")}
            />
          )}
        </div>
      );
    }

    if (field.type === "radio") {
      return (
        <div
          className={`flex min-h-11 flex-wrap items-center gap-x-5 gap-y-3 ${fieldErrors[field.name] ? "rounded-lg border border-red-500 p-2" : ""
            }`}
        >
          {[...(field.options ?? [])]
            .sort((a, b) => a.displayOrder - b.displayOrder)
            .map((option) => (
              <label
                key={option.value}
                className="flex cursor-pointer items-center gap-2 text-sm text-gray-700"
              >
                <input
                  type="radio"
                  name={field.name}
                  value={option.value}
                  checked={value === option.value}
                  required={field.isRequired}
                  onChange={(event) =>
                    onChange(field.name, event.target.value)
                  }
                  className="h-4 w-4 accent-blue-600"
                />
                <span>{option.label}</span>
              </label>
            ))}
        </div>
      );
    }

    if (field.type === "checkbox") {
      return (
        <label
          className={`flex min-h-11 cursor-pointer items-center gap-2 ${fieldErrors[field.name] ? "rounded-lg border border-red-500 p-2" : ""
            }`}
        >
          <input
            type="checkbox"
            checked={Boolean(value)}
            onChange={(event) =>
              onChange(field.name, event.target.checked)
            }
            className="h-4 w-4 rounded accent-blue-600"
          />

          <span
            className={`text-sm ${fieldErrors[field.name]
              ? "font-medium text-red-600"
              : "text-gray-700"
              }`}
          >
            {fieldErrors[field.name] ||
              field.placeholder ||
              getShortLabel(field)}
          </span>
        </label>
      );
    }

    return (
      <div className="relative w-full">
        {field.prefix && (
          <span className="absolute left-3 top-1/2 -translate-y-1/2 text-sm text-gray-700">
            {field.prefix}
          </span>
        )}

        <input
          type={field.type === "number" ? "text" : field.type}
          inputMode={field.type === "number" ? "decimal" : undefined}
          value={String(value)}
          placeholder={placeholder}
          required={field.isRequired}
          {...validationProps}
          onChange={(event) => {
            const inputValue = event.target.value;

            // Allow only digits and one decimal point
            if (
              field.type === "number" &&
              inputValue !== "" &&
              !/^\d*\.?\d*$/.test(inputValue)
            ) {
              return;
            }

            setEditedFields((prev) =>
              prev.includes(field.name)
                ? prev
                : [...prev, field.name]
            );

            onChange(
              field.name,
              getInputValue(field, inputValue)
            );
          }}
          className={getFieldClass(
            field.name,
            field.prefix ? "h-11 pl-12" : "h-11"
          )}
        />
      </div>
    );
  };

  // Reusable variant input rendering
  const renderVariantField = (
    field: Field,
    fieldName: string
  ) => {
    const value = values[fieldName] ?? "";
    const validationProps = getValidationProps(field);
    const placeholder = fieldErrors[field.name] || field.placeholder || "";
    if (field.type === "textarea") {
      return (
        <div className="relative w-full">
          <textarea
            value={String(value ?? "")}
            placeholder={placeholder}
            required={field.isRequired}
            onChange={(event) => {
              const inputValue = event.target.value;

              setEditedFields((prev) =>
                prev.includes(fieldName)
                  ? prev
                  : [...prev, fieldName]
              );

              onChange(fieldName, inputValue);
            }}
            className={getFieldClass(
              fieldName,
              "min-h-28 resize-y"
            )}
          />
        </div>
      );
    }


    if (field.type === "dropdown" || field.type === "select") {
      const showOtherInput =
        hasOtherOption(field) && isOtherSelected(value);

      const otherFieldName = getOtherFieldName(fieldName);

      return (
        <div className="space-y-3">
          <select
            value={String(value ?? "")}
            required={field.isRequired}
            onChange={(event) =>
              onChange(fieldName, event.target.value)
            }
            className={getFieldClass(fieldName, "h-12 w-full ")}
          >
            {/* <option value="" disabled>
              {placeholder || "Select"}
            </option> */}

            {[...(field.options ?? [])]
              .sort((a, b) => a.displayOrder - b.displayOrder)
              .map((option) => (
                <option value="" disabled hidden>
                  {field.placeholder || `Select ${field.label}`}
                </option>
              ))}
          </select>

          {showOtherInput && (
            <input
              type="text"
              value={String(values[otherFieldName] ?? "")}
              placeholder={`Please specify ${field.label}`}
              onChange={(event) =>
                onChange(otherFieldName, event.target.value)
              }
              className={getFieldClass(otherFieldName, "h-11")}
            />
          )}
        </div>
      );
    }

    return (
      <input
        type={field.type === "number" ? "text" : field.type}
        inputMode={field.type === "number" ? "decimal" : undefined}
        value={String(value)}
        placeholder={placeholder}
        required={field.isRequired}
        {...validationProps}
        onChange={(event) => {
          const inputValue = event.target.value;

          // Allow only digits and one decimal point
          if (
            field.type === "number" &&
            inputValue !== "" &&
            !/^\d*\.?\d*$/.test(inputValue)
          ) {
            return;
          }

          setEditedFields((prev) =>
            prev.includes(fieldName)
              ? prev
              : [...prev, fieldName]
          );

          onChange(
            fieldName,
            inputValue
          );
        }}
        className={getFieldClass(
          fieldName,
          field.prefix
            ? "h-11 w-full min-w-0 pl-10"
            : "h-11 w-full min-w-0"
        )}
      />
    );
  };

  // Technology table - backend vehicle variants
  const renderTechnologyTable = () => {
    if (technologyFields.length === 0) return null;

    if (technologyVariants.length === 0) {
      return (
        <div className="p-4 text-sm text-red-500">
          Vehicle variant configuration not received from backend.
        </div>
      );
    }

    return (
      <div className="w-full min-w-0 px-0 py-4">
        <table className="w-full table-fixed border-collapse border border-gray-300">
          <colgroup>
            <col style={{ width: "30%" }} />

            {technologyVariants.map((variant) => (
              <col
                key={variant.id}
                style={{
                  width: `${70 / technologyVariants.length}%`,
                }}
              />
            ))}
          </colgroup>

          <thead>
            <tr className="bg-gray-100">
              <th className="border border-gray-300 px-2 py-3 text-center text-sm font-semibold whitespace-normal break-words">
              </th>

              {technologyVariants.map((variant) => (
                <th
                  key={variant.id}
                  className="border border-gray-300 px-4 py-3 text-center text-sm font-semibold"
                >
                  {variant.label}
                </th>
              ))}
            </tr>
          </thead>

          <tbody>
            {technologyFields.map((field) => (
              <tr key={field.id}>

                <td className="border border-gray-300 px-4 py-3 text-sm font-medium text-gray-700">
                  <div className="flex items-center gap-2">
                    <span title={field.label}>
                      {getShortLabel(field)}
                    </span>

                    {field.isRequired && (
                      <span className="text-red-500">*</span>
                    )}

                    <InfoIcon field={field} />
                  </div>
                </td>


                {technologyVariants.map((variant) => {
                  const fieldName = `${field.name}_${variant.id}`;

                  return (
                    <td
                      key={variant.id}
                      className="border border-gray-300 px-3 py-3"
                    >
                      {renderVariantField(field, fieldName)}
                    </td>
                  );
                })}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    );
  };

  // Weighment table - backend wdVariants
  const renderWeighmentTable = () => {
    if (weighmentFields.length === 0) return null;

    if (weighmentVariants.length === 0) {
      return (
        <div className="p-4 text-sm text-red-500">
          Weighment variant configuration not received from backend.
        </div>
      );
    }

    return (
      <div className="w-full min-w-0 max-w-full overflow-hidden px-2 py-4 sm:px-4">
        <table className="w-full table-fixed border-collapse border border-gray-300">
          <colgroup>
            <col style={{ width: "30%" }} />

            {weighmentVariants.map((variant) => (
              <col
                key={variant.id}
                style={{
                  width: `${70 / weighmentVariants.length}%`,
                }}
              />
            ))}
          </colgroup>

          <thead>
            <tr className="bg-gray-100">
              <th className="border border-gray-300 px-4 py-3 text-left text-sm font-semibold">
                Weights
              </th>

              {weighmentVariants.map((variant) => (
                <th
                  key={variant.id}
                  className="border border-gray-300 px-4 py-3 text-center text-sm font-semibold"
                >
                  {variant.label}
                </th>
              ))}
            </tr>
          </thead>

          <tbody>
            {weighmentFields.map((field) => (
              <tr key={field.id}>

                <td className="border border-gray-300 px-4 py-3 text-sm font-medium text-gray-700">
                  <div className="flex items-center gap-2">
                    <span title={field.label}>
                      {getShortLabel(field)}
                    </span>

                    {field.isRequired && (
                      <span className="text-red-500">*</span>
                    )}

                    <InfoIcon field={field} showAlways />
                  </div>
                </td>


                {weighmentVariants.map((variant) => {
                  const fieldName = `${field.name}_${variant.id}`;

                  return (
                    <td
                      key={variant.id}
                      className="border border-gray-300 px-3 py-3"
                    >
                      {renderVariantField(field, fieldName)}
                    </td>
                  );
                })}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    );
  };

  
const renderWheelRimCell = (
  fieldName: string,
  matchingFieldNames: string[]
) => {
  const field = visibleFields.find(
    (item) => item.name === fieldName
  );

  if (!field) return null;

  const value = values[fieldName] ?? "";
  const validationProps = getValidationProps(field);

  const groupKey = matchingFieldNames.join("|");

  // Copy the first entered value only once per row.
  const handleInitialCopy = () => {
    if (initializedWheelRimGroupsRef.current.has(groupKey)) {
      return;
    }

    const currentValue = values[fieldName];

if (
  typeof currentValue !== "string" &&
  typeof currentValue !== "number" &&
  typeof currentValue !== "boolean"
) {
  return;
}

    if (
      currentValue === undefined ||
      String(currentValue).trim() === ""
    ) {
      return;
    }

    // Mark the row as initialized before copying.
    initializedWheelRimGroupsRef.current.add(groupKey);

    matchingFieldNames.forEach((name) => {
      if (name !== fieldName) {
        onChange(name, currentValue);
      }
    });
  };

  if (
    field.type?.toLowerCase() === "select" ||
    field.type?.toLowerCase() === "dropdown"
  ) {
    return (
      <select
        value={String(value)}
        required={field.isRequired}
        onChange={(event) => {
          onChange(fieldName, event.target.value);
        }}
        onBlur={handleInitialCopy}
        className={getFieldClass(
          fieldName,
          "h-11 w-full min-w-0"
        )}
      >
        <option value="" disabled hidden>
          {field.placeholder || `Select ${field.label}`}
        </option>

        {[...(field.options ?? [])]
          .sort(
            (a, b) =>
              (a.displayOrder ?? 0) - (b.displayOrder ?? 0)
          )
          .map((option) => (
            <option
              key={option.value}
              value={option.value}
              disabled={option.isActive === false}
            >
              {option.label}
            </option>
          ))}
      </select>
    );
  }

  return (
    <div className="relative w-full">
      {field.prefix && (
        <span className="absolute left-3 top-1/2 -translate-y-1/2 text-sm text-gray-700">
          {field.prefix}
        </span>
      )}

      <input
        type="text"
        inputMode={
          field.type === "number" ? "decimal" : undefined
        }
        value={String(value)}
        placeholder={field.placeholder || ""}
        required={field.isRequired}
        {...validationProps}
        onChange={(event) => {
          const inputValue = event.target.value;

          if (
            field.type === "number" &&
            inputValue !== "" &&
            !/^\d*\.?\d*$/.test(inputValue)
          ) {
            return;
          }

          // Update only the field being edited.
          onChange(fieldName, inputValue);
        }}
        onBlur={handleInitialCopy}
        className={getFieldClass(
          fieldName,
          field.prefix ? "h-11 pl-14" : "h-11"
        )}
      />
    </div>
  );
};


  const renderWheelRimTable = () => {
    const rows = [
      {
        label: "Make",
        front: "wheelRimFrontMake",
        rear: "wheelRimRearMake",
        spare: "wheelRimSpareMake",
      },
      {
        label: "BIS License Number",
        front: "wheelRimFrontBisLicense",
        rear: "wheelRimRearBisLicense",
        spare: "wheelRimSpareBisLicense",
      },
      {
        label: "Part Number of Wheel Rim Supplier",
        front: "wheelRimFrontSupplierPartNumber",
        rear: "wheelRimRearSupplierPartNumber",
        spare: "wheelRimSpareSupplierPartNumber",
      },
      {
        label: "Size",
        front: "wheelRimFrontSize",
        rear: "wheelRimRearSize",
        spare: "wheelRimSpareSize",
      },
      {
        label: "Type (Alloy / Sheet Metal / Spoke)",
        front: "wheelRimFrontType",
        rear: "wheelRimRearType",
        spare: "wheelRimSpareType",
      },
    ];

    return (
      <div className="w-full min-w-0 max-w-full overflow-x-clip">
        <table className="w-full  table-fixed border-collapse border border-gray-300">
          <colgroup>
            <col style={{ width: "28%" }} />
            <col style={{ width: "24%" }} />
            <col style={{ width: "24%" }} />
            <col style={{ width: "24%" }} />
          </colgroup>

          <thead>
            <tr className="bg-gray-100">
              <th className="border border-gray-300 px-4 py-3 text-left">
                Field
              </th>
              <th className="border border-gray-300 px-4 py-3 text-left">
                Front
              </th>
              <th className="border border-gray-300 px-4 py-3 text-left">
                Rear
              </th>
              <th className="border border-gray-300 px-4 py-3 text-left">
                Spare Wheel
              </th>
            </tr>
          </thead>

          <tbody>
            {rows.map((row) => {
              const matchingNames = [
                row.front,
                row.rear,
                row.spare,
              ];

              return (
                <tr key={row.label}>

                  <td className="border border-gray-300 px-4 py-3 text-sm font-medium text-gray-700">
                    <div className="flex items-center gap-2">
                      {row.label}

                      <InfoIcon
                        field={getTableInfoField(
                          row.front,
                          row.rear,
                          row.spare
                        )}
                        showAlways
                      />
                    </div>
                  </td>


                  <td className="border border-gray-300 px-3 py-3">
                    {renderWheelRimCell(
                      row.front,
                      matchingNames
                    )}
                  </td>

                  <td className="border border-gray-300 px-3 py-3">
                    {renderWheelRimCell(
                      row.rear,
                      matchingNames
                    )}
                  </td>

                  <td className="border border-gray-300 px-3 py-3">
                    {renderWheelRimCell(
                      row.spare,
                      matchingNames
                    )}
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
    );
  };
  const renderTyreSpecificationTable = () => {
    const rows = [
      {
        label: "Speed Index",
        front: "tyreSpeedIndexFront",
        rear: "tyreSpeedIndexRear",
        spare: "tyreSpeedIndexSpare",
      },
      {
        label: "Load Index / Load Rating",
        front: "tyreLoadIndexFront",
        rear: "tyreLoadIndexRear",
        spare: "tyreLoadIndexSpare",
      },
      {
        label: "Tyre Type (Radial / Cross / Tube / Tubeless)",
        front: "tyreTypeFront",
        rear: "tyreTypeRear",
        spare: "tyreTypeSpare",
      },
    ];

    return (
      <div className="w-full min-w-0 max-w-full overflow-hidden">
        <table className="w-full min-w-0 max-w-full table-fixed border-collapse border border-gray-300">
          <colgroup>
            <col style={{ width: "28%" }} />
            <col style={{ width: "24%" }} />
            <col style={{ width: "24%" }} />
            <col style={{ width: "24%" }} />
          </colgroup>

          <thead>
            <tr className="bg-gray-100">
              <th className="border border-gray-300 px-2 py-3 text-left">
                Field
              </th>
              <th className="border border-gray-300 px-2 py-3 text-left">
                Front
              </th>
              <th className="border border-gray-300 px-2 py-3 text-left">
                Rear
              </th>
              <th className="border border-gray-300 px-2 py-3 text-left">
                Spare Wheel
              </th>
            </tr>
          </thead>

          <tbody>
            {rows.map((row) => {
              const matchingNames = [
                row.front,
                row.rear,
                row.spare,
              ];

              return (
                <tr key={row.label}>

                  <td className="border border-gray-300 px-4 py-3 text-sm font-medium text-gray-700">
                    <div className="flex items-center gap-2">
                      {row.label}

                      <InfoIcon
                        field={getTableInfoField(
                          row.front,
                          row.rear,
                          row.spare
                        )}
                        showAlways
                      />
                    </div>
                  </td>


                  <td className="border border-gray-300 px-2 py-3">
                    {renderWheelRimCell(row.front, matchingNames)}
                  </td>

                  <td className="border border-gray-300 px-2 py-3">
                    {renderWheelRimCell(row.rear, matchingNames)}
                  </td>

                  <td className="border border-gray-300 px-2 py-3">
                    {renderWheelRimCell(row.spare, matchingNames)}
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
    );
  };

  if (visibleFields.length === 0) {
    return (
      <div className="p-6 text-sm text-gray-500">
        No fields available for the current selection.
      </div>
    );
  }

  return (
    <>
      {/* Wheel Rim Details Table - FIRST */}
      {visibleFields.some((field) =>
        wheelRimFieldNames.includes(field.name)
      ) && (
          <div className="w-full px-4 py-6 sm:px-6">
            <div className="mb-5">
              <h3 className="text-lg font-bold text-gray-800">
                Wheel Rim
              </h3>

            </div>

            {renderWheelRimTable()}
          </div>
        )}

      {/* Tyre Specification Table */}
      {visibleFields.some((field) =>
        tyreSpecificationFieldNames.includes(field.name)
      ) && (
          <div className="w-full px-4 py-6 sm:px-6">
            <div className="mb-5">
              <h3 className="text-lg font-bold text-gray-800">
                Tyre Specification
              </h3>
            </div>

            {renderTyreSpecificationTable()}
          </div>
        )}

      {/* Weighment Details Table - FIRST */}
      {weighmentFields.length > 0 && (
        <div className="w-full">
          {renderWeighmentTable()}
        </div>
      )}

      {/* Normal fields */}


      <div className="grid grid-cols-1 gap-x-6 gap-y-7 p-4 sm:p-6 md:grid-cols-2 lg:grid-cols-3">
        {normalFields.map((field) => {
          const suffix = getVdsSequenceSuffix(field.name);

          // Display four VDS fields in one row
          if (suffix) {
            const vdsGroup = [
              normalFields.find(
                (f) => f.name === `vdsSequenceNumber${suffix}`
              ),
              normalFields.find(
                (f) => f.name === `vds${suffix}`
              ),
              normalFields.find(
                (f) => f.name === `vdsType${suffix}`
              ),
              normalFields.find(
                (f) => f.name === `value${suffix}`
              ),
            ].filter((f): f is Field => Boolean(f));

            return (
              <div
                key={`vds-${suffix}`}
               className="col-span-full grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4"              >
                {vdsGroup.map((vdsField) => (
                  <div key={vdsField.id} className="min-w-0">
                    <div className="mb-2 flex items-center gap-2">
                      <label
                        title={vdsField.label}
                        className="text-sm font-medium leading-5 text-gray-700"
                      >
                        {getShortLabel(vdsField)}
                        {vdsField.isRequired && (
                          <span className="ml-1 text-red-500">*</span>
                        )}
                      </label>

                      {(vdsField.infodata ||
                        vdsField.infoImages?.length ||
                        vdsField.placeholder) && (
                          <div className="group relative inline-flex items-center">
                            <img
                              src={infoIcon}
                              alt="Info"
                              tabIndex={0}
                              className="h-4 w-4 cursor-pointer"
                            />

                            <div className="invisible opacity-0 group-hover:visible group-hover:opacity-100 group-focus-within:visible group-focus-within:opacity-100 absolute left-0 top-full z-[1000] mt-2 w-max max-w-[320px] rounded-md bg-gray-800 px-3 py-2 shadow-xl transition-opacity duration-200">
                              {(vdsField.infodata || vdsField.placeholder) && (
                                <p className="mb-2 text-xs leading-5 text-white last:mb-0">
                                  {vdsField.infodata || vdsField.placeholder}
                                </p>
                              )}

                              {vdsField.infoImages?.map((image, index) => (
                                <img
                                  key={`${image}-${index}`}
                                  src={getInfoImageUrl(image)}
                                  alt={`Information ${index + 1}`}
                                  className="mb-2 h-auto w-full rounded-md object-contain last:mb-0"
                                />
                              ))}
                            </div>
                          </div>
                        )}
                    </div>

                    {renderField(vdsField)}
                  </div>
                ))}
              </div>
            );
          }

          // Skip the remaining three VDS fields because they are already rendered
          if (isVdsSequenceField(field.name)) {
            return null;
          }

          // Existing normal field layout
          return (
            <Fragment key={field.id}>
              <div
                className={
                  field.type === "heading" ||
                    field.type === "subheading" ||
                    field.type === "textarea" ||
                    field.name === "co2ReducingTechnologiesAvailable"
                    ? "md:col-span-2 lg:col-span-3"
                    : ""
                }
              >
                {field.type !== "heading" &&
                  field.type !== "subheading" && (
                    <div className="mb-2 flex items-center gap-2">
                      <label
                        title={field.label}
                        className="text-sm font-medium leading-5 text-gray-700"
                      >
                        {getShortLabel(field)}
                        {field.isRequired && (
                          <span className="ml-1 text-red-500">*</span>
                        )}
                      </label>

                      {(field.infodata ||
                        field.infoImages?.length ||
                        field.placeholder) && (
                          <div className="group relative inline-flex items-center">
                            <img
                              src={infoIcon}
                              alt="Info"
                              tabIndex={0}
                              className="h-4 w-4 cursor-pointer"
                            />

                            <div className="invisible opacity-0 group-hover:visible group-hover:opacity-100 group-focus-within:visible group-focus-within:opacity-100 absolute left-0 top-full z-[1000] mt-2 w-max max-w-[320px] rounded-md bg-gray-800 px-3 py-2 shadow-xl transition-opacity duration-200">
                              {(field.infodata || field.placeholder) && (
                                <p className="mb-2 text-xs leading-5 text-white last:mb-0">
                                  {field.infodata || field.placeholder}
                                </p>
                              )}

                              {field.infoImages?.map((image, index) => (
                                <img
                                  key={`${image}-${index}`}
                                  src={getInfoImageUrl(image)}
                                  alt={`Information ${index + 1}`}
                                  className="mb-2 h-auto w-full rounded-md object-contain last:mb-0"
                                />
                              ))}
                            </div>
                          </div>
                        )}
                    </div>
                  )}

                {renderField(field)}

                {field.name === "co2ReducingTechnologiesAvailable" &&
                  renderTechnologyTable()}
              </div>
            </Fragment>
          );
        })}
      </div>



      {/* Inflation Pressure Table - LAST */}
      {visibleFields.some(
        (field) => field.name === "tyreInflationPressureUnladen"
      ) && (
          <div className="w-full px-4 py-6 sm:px-6">
            <div className="mb-5">
              <h3 className="text-lg font-bold text-gray-800">
                Tyre Inflation Pressure
              </h3>
              <p className="mt-1 text-sm text-gray-500">
                Enter tyre pressure for unladen and laden conditions.
              </p>
            </div>

            {renderInflationPressureTable()}
          </div>
        )}

      {/* Image popup */}
      {selectedImages && (
        <div
          className="fixed inset-0 z-[1000] flex items-center justify-center bg-black/50 p-4"
          onClick={() => setSelectedImages(null)}
        >
          <div
            className="relative w-full max-w-[320px] rounded-lg bg-white p-3 pt-11 shadow-2xl"
            onClick={(event) => event.stopPropagation()}
          >
            <button
              type="button"
              onClick={() => setSelectedImages(null)}
              className="absolute right-3 top-3 z-10 flex h-7 w-7 items-center justify-center rounded-full bg-gray-100 text-lg text-gray-600 hover:bg-gray-200"
            >
              &times;
            </button>

            <div className="flex max-h-[50vh] flex-col items-center gap-2 overflow-y-auto p-2">
              {selectedImages.map((image, index) => (
                <img
                  key={`${image}-${index}`}
                  src={getInfoImageUrl(image)}
                  alt={`Reference ${index + 1}`}
                  onError={(event) => {
                    console.error("Failed to load info image:", getInfoImageUrl(image));
                    event.currentTarget.style.display = "none";
                  }}
                  className="h-auto max-h-[45vh] w-full rounded-md object-contain"
                />
              ))}
            </div>
          </div>
        </div>
      )}
    </>
  );
};

export default FormFields;
