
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
  helpText?: string;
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

  const normalFields = visibleFields.filter(
    (field) =>
      !technologyFieldNames.includes(field.name) &&
      !weighmentFieldNames.includes(field.name)
  );

  const [selectedImages, setSelectedImages] =
    useState<string[] | null>(null);
  const [editedFields, setEditedFields] = useState<string[]>([]);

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
            {/* <option value="" disabled> */}
              {/* {placeholder || "Select an option"} */}
            {/* </option> */}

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

          <span className="text-sm text-gray-700">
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
            className={getFieldClass(fieldName, "h-11")}
          >
            {/* <option value="" disabled>
              {placeholder || "Select"}
            </option> */}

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
          field.name,
          field.prefix ? "h-11 pl-12" : "h-11"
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
                <td className="border border-gray-300 px-2 py-3 text-sm font-medium text-gray-700 whitespace-normal break-words">
                  <span title={field.label}>
                    {getShortLabel(field)}
                  </span>

                  {field.isRequired && (
                    <span className="ml-1 text-red-500">*</span>
                  )}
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
      <div className="w-full overflow-x-auto p-4 sm:p-6">
        <table className="w-full min-w-[1500px] table-fixed border-collapse border border-gray-300">
          <colgroup>
            <col style={{ width: "40%" }} />

            {weighmentVariants.map((variant) => (
              <col
                key={variant.id}
                style={{
                  width: `${60 / weighmentVariants.length}%`,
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
                  <span title={field.label} >
                    {getShortLabel(field)}
                  </span>

                  {field.isRequired && (
                    <span className="ml-1 text-red-500">*</span>
                  )}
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

  if (visibleFields.length === 0) {
    return (
      <div className="p-6 text-sm text-gray-500">
        No fields available for the current selection.
      </div>
    );
  }

  return (
    <>

     {/* Weighment Details Table - FIRST */}
    {weighmentFields.length > 0 && (
      <div className="w-full">
        {renderWeighmentTable()}
      </div>
    )}
      {/* Normal fields */}
      <div className="grid grid-cols-1 gap-x-6 gap-y-7 p-4 sm:p-6 md:grid-cols-2">
        {normalFields.map((field) => (
          <Fragment key={field.id}>
            <div
              className={
                field.type === "heading" ||
                  field.type === "subheading" ||
                  field.type === "textarea" ||
                  field.name === "co2ReducingTechnologiesAvailable"
                  ? "md:col-span-2"
                  : ""
              }
            >
              {field.type !== "heading" &&
                field.type !== "subheading" && (
                  <div className="mb-2 flex items-center gap-2">
                    <label
                      title={field.label}
                      className="text-sm font-medium leading-5 text-gray-700 "
                    >
                      {getShortLabel(field)}

                      {field.isRequired && (
                        <span className="ml-1 text-red-500">*</span>
                      )}
                    </label>


                    {field.infoImages?.length ? (
                      <div className="group relative inline-flex items-center">
                        {/* Info icon */}
                        <img
                          src={infoIcon}
                          alt="Info"
                          tabIndex={0}
                          className="h-4 w-4 cursor-pointer"
                        />

                        {/* Image popup appears on hover */}
                        <div
                          className="
        invisible opacity-0
        group-hover:visible group-hover:opacity-100
        group-focus-within:visible group-focus-within:opacity-100
        absolute left-0 top-full z-[1000] mt-2
        w-[320px] max-w-[80vw]
        rounded-lg border border-gray-200
        bg-white p-2 shadow-xl
        transition-opacity duration-200
        pointer-events-none
      "
                        >
                          {field.infoImages.map((image, index) => (
                            <img
                              key={`${image}-${index}`}
                              src={getInfoImageUrl(image)}
                              alt={`Information ${index + 1}`}
                              className="h-auto w-full rounded-md object-contain"
                            />
                          ))}
                        </div>
                      </div>
                    ) : field.placeholder ? (

                      <span className="group relative inline-flex items-center">
                        <img
                          src={infoIcon}
                          alt="Info"
                          tabIndex={0}
                          className="h-4 w-4 cursor-pointer"
                        />

                        <span className="invisible absolute bottom-full left-1/2 z-50 mb-2 w-max max-w-64 -translate-x-1/2 rounded-md bg-gray-800 px-3 py-2 text-xs text-white shadow-lg group-hover:visible group-focus-within:visible">
                          {field.placeholder}
                        </span>
                      </span>
                    ) : null}
                  </div>
                )}

              {renderField(field)}
              {field.name === "co2ReducingTechnologiesAvailable" &&
                renderTechnologyTable()}
            </div>
          </Fragment>
        ))}
      </div>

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
