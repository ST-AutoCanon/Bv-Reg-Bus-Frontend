
import { useCallback, useEffect, useState, useRef } from "react";

import Sidebar from "../components/Sidebar";
import MainCategories from "../components/MainCategories";
import SubCategories from "../components/Subcategories";
import FormFields from "../components/FormFields";
import FormActions from "../components/FormAction";
import Busimage from "../../../../assets/images/Busimage1.png";
import ApproveSuccess from "../../../Auth/approveSuccess";
import SealSignDetails from "../components/SealSignDetails";
import Abbreviation from "../components/Abbrevation";
import StatusPopup from "../components/StatusPopup";

import {
  type FormValues,
  type VisibilityRule,
} from "../utils/visibility";

type FormFieldValue = string | number | boolean;
type SubCategoryValues = Record<string, FormFieldValue>;
type SubmissionFormValues = Record<string, SubCategoryValues>;

interface User {
  _id?: string;
  id?: string;
  name?: string;
  email?: string;
  username?: string;
}
interface RegisteredUserDetails {
  firstName?: string;
  lastName?: string;
  name?: string;
  fullName?: string;
  contactPerson?: string;

  email?: string;
  emailId?: string;
  emailAddress?: string;

  contact?: string;
  contactNumber?: string;
  telephone?: string;
  telephoneNo?: string;
  telephoneno?: string;
  phone?: string;
  phoneNumber?: string;
  mobile?: string;
  mobileNumber?: string;
  alternateContact?: string;

  businessName?: string;
  address1?: string;
  zipCode?: string;
  profileAddress?: string | {
    address1?: string;
    zipCode?: string;
  };

  [key: string]: unknown;
}

interface ApiResponse<T> {
  success?: boolean;
  status?: string;
  count?: number;
  message?: string;
  error?: string;
  errors?: unknown;
  data?: T;
  body?: T;
  submissions?: T;
  user?: User;
}

type Category = {
  id: string;
  name: string;
  code: string;
  displayOrder: number;
  isActive: boolean;
  visibility?: VisibilityRule | VisibilityRule[];
};

type SubCategory = {
  id: string;
  categoryId: string;
  name: string;
  code: string;
  displayOrder: number;
  isActive: boolean;
  visibility?: VisibilityRule | VisibilityRule[];
};

type FieldOption = {
  label: string;
  value: string;
  displayOrder: number;
};

type Variant = {
  id: string;
  label: string;
};

type VariantConfig = {
  vehicleVariants?: Variant[];
  wdVariants?: Variant[];
};

type FieldsApiData = {
  fields?: Field[];
  technologyVariantConfig?: VariantConfig;
  variantConfig?: VariantConfig;
  vehicleVariants?: Variant[];
  wdVariants?: Variant[];
};

type Field = {
  id: string;
  subCategoryId: string;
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
  | "textarea";
  placeholder: string;
  prefix?: string;
  suggestionFrom?: string;
  isRequired: boolean;
  displayOrder: number;
  options: FieldOption[];
  validation: {
    minLength?: number;
    maxLength?: number;
    email?: boolean;
    [key: string]: unknown;
  };
  isActive: boolean;
  visibility?: VisibilityRule | VisibilityRule[];
};

type RequestInfo = {
  vehicleType: string;
  fuelType: string;
  certificationType: string;
  unloadedWeightWithoutBattery: string;
  category: string;
  preferredTestingAgency: string;
};

type Submission = {
  _id: string;
  requestInfo: RequestInfo;
  values: SubmissionFormValues;
  vehicleImage?: string;
  status?: "draft" | "completed";
  createdAt: string;
  updatedAt: string;
};

type DetailsProps = {
  submissionId: string;
  onClose: () => void;
  onSaved: () => void;
};

/*
|--------------------------------------------------------------------------
| API CONFIGURATION
|--------------------------------------------------------------------------
*/

const API_URL = (process.env.REACT_APP_BASE_URL || "").replace(/\/+$/, "");

// const getVehicleImageUrl = (imagePath?: string) => {
// console.log("[VEHICLE IMAGE] Original image path:", imagePath);
// console.log("[VEHICLE IMAGE] API_URL:", API_URL);

// if (!imagePath) {
//   console.warn("[VEHICLE IMAGE] No image path received. Using default image.");
//   return Busimage;
// }

// if (/^https?:\/\//i.test(imagePath)) {
//   console.log("[VEHICLE IMAGE] Full image URL:", imagePath);
//   return imagePath;
// }

//   const backendURL = API_URL
//     .replace(/\/api\/?$/, "")
//     .replace(/\/+$/, "");

//   const finalImageURL =
//     `${backendURL}/${imagePath.replace(/^\/+/, "")}`;

//   console.log("[VEHICLE IMAGE] Backend URL:", backendURL);
//   console.log("[VEHICLE IMAGE] Final image URL:", finalImageURL);

//   return finalImageURL;
// };


const getDefaultVehicleImageUrl = () => {
  const backendURL = API_URL.replace(/\/api\/?$/, "").replace(/\/+$/, "");

  return `${backendURL}/uploads/vehicles/default.png`;
};

const getVehicleImageUrl = (imagePath?: string) => {
  if (!imagePath || !imagePath.trim()) {
    return getDefaultVehicleImageUrl();
  }

  if (/^https?:\/\//i.test(imagePath)) {
    return imagePath;
  }

  const backendURL = API_URL.replace(/\/api\/?$/, "").replace(/\/+$/, "");

  return `${backendURL}/${imagePath.replace(/^\/+/, "")}`;
};

/*
|--------------------------------------------------------------------------
| TOKEN RETRIEVAL
|--------------------------------------------------------------------------
*/

const getStoredToken = (): string | null => {
  try {
    const persistedRoot = localStorage.getItem("persist:root");

    if (persistedRoot) {
      const root = JSON.parse(persistedRoot);

      let credentials = root?.loginCredential;

      if (typeof credentials === "string") {
        try {
          credentials = JSON.parse(credentials);
        } catch {
          credentials = null;
        }
      }

      const token =
        credentials?.token ??
        credentials?.accessToken ??
        credentials?.userData?.token ??
        credentials?.user?.token ??
        root?.token ??
        root?.accessToken;

      if (typeof token === "string" && token.trim()) {
        return token.trim();
      }
    }
  } catch (err) {
    console.error("[Details] Failed to read stored token:", err);
  }

  return localStorage.getItem("token")?.trim() || null;
};

/*
|--------------------------------------------------------------------------
| API RESPONSE HELPERS
|--------------------------------------------------------------------------
*/

const getErrorMessage = (
  data: ApiResponse<unknown>,
  fallback: string,
): string => {
  return data.message || data.error || fallback;
};

const readApiResponse = async <T,>(
  response: Response,
  fallback: string,
): Promise<ApiResponse<T>> => {
  const responseText = await response.text();

  let data: ApiResponse<T> = {};

  if (responseText.trim()) {
    try {
      data = JSON.parse(responseText) as ApiResponse<T>;
    } catch {
      throw new Error(
        `Invalid JSON response (HTTP ${response.status}).`,
      );
    }
  } else if (response.ok) {
    throw new Error("Empty response body from API.");
  }

  if (!response.ok) {
    throw new Error(
      getErrorMessage(
        data,
        response.status === 401 || response.status === 403
          ? "Authentication failed. Please sign in again."
          : `${fallback} (HTTP ${response.status}).`,
      ),
    );
  }

  return data;
};

const normalizeFieldName = (value: string): string =>
  value.replace(/[^a-zA-Z0-9]/g, "").toLowerCase();

const getRegisteredValue = (
  field: Field,
  details: RegisteredUserDetails | null,
): string | undefined => {
  if (!details) return undefined;

  const aliases: Record<string, string[]> = {
    email: [
      "email",
      "emailId",
      "emailAddress",
    ],

    telephone: [
      "contact",
      "contactNumber",
      "telephone",
      "telephoneNo",
      "telephoneno",
      "phone",
      "phoneNumber",
      "mobile",
      "mobileNumber",
    ],

    contactperson: [
      "contactPerson",
      "contactPersonName",
      "fullName",
    ],

    manufacturer: [
      "nameaddressmanufacture",
      "manufacturerNameAddress",
      "nameAndAddressOfManufacturer",
    ],
  };

  const aliasLookup: Record<string, string> = {};

  Object.entries(aliases).forEach(([group, names]) => {
    names.forEach((name) => {
      aliasLookup[normalizeFieldName(name)] = group;
    });
  });

  // suggestionFrom takes priority over the field's own name.
  const sourceName = field.suggestionFrom || field.name;

  const normalizedSource = normalizeFieldName(sourceName);
  const normalizedField = normalizeFieldName(field.name);

  const group =
    aliasLookup[normalizedSource] ||
    aliasLookup[normalizedField];

  if (!group) return undefined;

  // Manufacturer Name & Address
  if (group === "manufacturer") {
    let profileAddress = details.profileAddress;

    if (typeof profileAddress === "string") {
      try {
        profileAddress = JSON.parse(profileAddress);
      } catch {
        profileAddress = undefined;
      }
    }

    const addressDetails =
      profileAddress && typeof profileAddress === "object"
        ? profileAddress
        : {};

    const businessName =
      details.businessName || "";

    const address1 =
      details.address1 ||
      addressDetails.address1 ||
      "";

    const zipCode =
      details.zipCode ||
      addressDetails.zipCode ||
      "";

    const manufacturerDetails = [
      businessName,
      address1,
      zipCode,
    ]
      .map((value) => String(value).trim())
      .filter(Boolean)
      .join(", ");

    return manufacturerDetails || undefined;
  }

  // Contact person
  if (group === "contactperson") {
    const directValue =
      details.contactPerson ||
      details.contactPersonName ||
      details.fullName;

    if (directValue) return String(directValue);

    const fullName = [
      details.firstName,
      details.lastName,
    ]
      .filter(
        (value) =>
          typeof value === "string" && value.trim(),
      )
      .join(" ");

    return fullName || undefined;
  }

  // Email and telephone
  const possibleNames = aliases[group] || [];

  for (const propertyName of possibleNames) {
    const value = details[propertyName];

    if (
      value !== undefined &&
      value !== null &&
      String(value).trim() !== ""
    ) {
      return String(value).trim();
    }
  }

  return undefined;
};

/*
|--------------------------------------------------------------------------
| COMPONENT
|--------------------------------------------------------------------------
*/

const Details = ({
  submissionId,
  onClose,
  onSaved,
}: DetailsProps) => {
  const [token] = useState<string | null>(() => getStoredToken());

  const mainContentRef = useRef<HTMLElement | null>(null);

  const [sidebarCollapsed, setSidebarCollapsed] = useState(true);
  const [mobileSidebarOpen, setMobileSidebarOpen] = useState(false);

  const [categories, setCategories] = useState<Category[]>([]);
  const [subCategories, setSubCategories] = useState<SubCategory[]>([]);
  const [fields, setFields] = useState<Field[]>([]);
  const [registeredUserDetails, setRegisteredUserDetails] =
    useState<RegisteredUserDetails | null>(null);


  // Backend variants
  const [variants, setVariants] = useState<Variant[]>([]);
  const [wdVariants, setWdVariants] = useState<Variant[]>([]);

  // Form values preserved by subcategory ID
  const [formValues, setFormValues] =
    useState<SubmissionFormValues>({});

  const [selectedCategory, setSelectedCategory] = useState(0);
  const [selectedSubCategory, setSelectedSubCategory] = useState(0);
  const [subCategoryCategoryMap, setSubCategoryCategoryMap] =
    useState<Record<string, string>>({});

  const [loadingCategories, setLoadingCategories] = useState(true);
  const [loadingSubCategories, setLoadingSubCategories] = useState(false);
  const [loadingFields, setLoadingFields] = useState(false);
  const [loadingSubmission, setLoadingSubmission] = useState(true);
  const [saving, setSaving] = useState(false);

  const [error, setError] = useState("");
  const [fieldErrors, setFieldErrors] = useState<Record<string, string>>({});

  const [submission, setSubmission] =
    useState<Submission | null>(null);

  const [dataSaved, setDataSaved] = useState(false);
  const [statusPopup, setStatusPopup] = useState<{
    message: string;
    type: "success" | "error";
  } | null>(null);

  const successMsg = "Data Saved Successfully";

  const currentCategory = categories[selectedCategory];
  const currentSubCategory = subCategories[selectedSubCategory];
  // Suggestions from Manufacturer Details
  const manufacturerSuggestions: Record<string, FormFieldValue> = {};

  const manufacturerCategory = categories.find(
    (category) =>
      category.name.trim().toLowerCase() ===
      "manufacturer details"
  );
  const manufacturerPlantCategory = categories.find(
    (category) =>
      category.name.trim().toLowerCase() ===
      "manufacturer plant details"
  );

  if (
    currentSubCategory?.categoryId === manufacturerPlantCategory?.id &&
    manufacturerCategory
  ) {
    Object.entries(formValues).forEach(
      ([subCategoryId, subCategoryValues]) => {
        const sourceCategoryId =
          subCategoryCategoryMap[subCategoryId];

        if (sourceCategoryId === manufacturerCategory.id) {
          Object.entries(subCategoryValues).forEach(
            ([fieldName, fieldValue]) => {
              if (
                fieldValue !== "" &&
                fieldValue !== null &&
                fieldValue !== undefined
              ) {
                manufacturerSuggestions[fieldName] = fieldValue;
              }
            }
          );
        }
      }
    );
  }

  const technologyFieldNames = [
    "regenerativeBraking",
    "startStopSystem",
    "tyrePressureMonitoringSystem",
    "sixOrMoreSpeedTransmission",
    "anyOtherTechnology",
  ];

  const weighmentFieldNames = [
    "weights",
    "vehicleKerbWeight",
    "frontAxle1Weight",
    "frontAxle2Weight",
    "rearAxleWeight",
  ];

  console.log("[Details DEBUG]", {
    loadingCategories,
    loadingSubCategories,
    loadingFields,
    selectedCategory,
    selectedSubCategory,
    currentCategoryName: currentCategory?.name,
    currentSubCategoryId: currentSubCategory?.id,
    currentSubCategoryName: currentSubCategory?.name,
    fieldsCount: fields.length,
    fieldNames: fields.map((field) => field.name),
    vehicleVariants: variants,
    wdVariants,
  });

  /*
  |--------------------------------------------------------------------------
  | LOAD EXISTING SUBMISSION
  |--------------------------------------------------------------------------
  */

  useEffect(() => {
    let cancelled = false;

    const loadSubmission = async () => {
      if (!submissionId) {
        setSubmission(null);
        setError("Request ID is missing.");
        setLoadingSubmission(false);
        return;
      }

      if (!token) {
        setSubmission(null);
        setError("No stored token was found. Please sign in again.");
        setLoadingSubmission(false);
        return;
      }

      try {
        setLoadingSubmission(true);
        setError("");

        const response = await fetch(
          `${API_URL}/bus/submissions/${encodeURIComponent(submissionId)}`,
          {
            method: "GET",
            cache: "no-store",
            headers: {
              Authorization: `Bearer ${token}`,
              Accept: "application/json",
              "Cache-Control": "no-cache",
              Pragma: "no-cache",
            },
          },
        );

        const result = await readApiResponse<Submission>(
          response,
          "Failed to load request",
        );

        const loadedSubmission = result.data;
        console.log("[VEHICLE IMAGE API RESPONSE]", {
          submissionId,
          completeSubmission: loadedSubmission,
          vehicleImage: loadedSubmission?.vehicleImage,
        });

        if (!loadedSubmission || typeof loadedSubmission !== "object") {
          throw new Error(
            "Response does not contain a valid submission.",
          );
        }

        if (cancelled) return;

        setSubmission(loadedSubmission);

        setFormValues(
          loadedSubmission.values &&
            typeof loadedSubmission.values === "object"
            ? loadedSubmission.values
            : {},
        );
      } catch (err) {
        if (cancelled) return;


        console.error("[Details] Load submission error:", err);

        setError(
          err instanceof Error
            ? err.message
            : "Failed to load request.",
        );
      } finally {
        if (!cancelled) {
          setLoadingSubmission(false);
        }
      }
    };

    void loadSubmission();

    return () => {
      cancelled = true;
    };
  }, [submissionId, token]);

  /*
|--------------------------------------------------------------------------
| LOAD REGISTERED USER DETAILS
|--------------------------------------------------------------------------
*/

  useEffect(() => {
    let cancelled = false;

    const fetchRegisteredUserDetails = async () => {
      if (!token) return;

      try {
        const response = await fetch(
          `${API_URL}/userRegistration/getRegisteredUserDetails`,
          {
            method: "GET",
            cache: "no-store",
            headers: {
              Authorization: `Bearer ${token}`,
              Accept: "application/json",
            },
          }
        );

        const result =
          await readApiResponse<RegisteredUserDetails>(
            response,
            "Failed to fetch registered user details"
          );

        if (cancelled) return;

        // Support different API response structures.
        const rawDetails =
          result.body ??
          result.data ??
          result.user;

        if (
          !rawDetails ||
          typeof rawDetails !== "object"
        ) {
          console.error(
            "[Details] Registration details missing:",
            result
          );
          return;
        }

        const responseObject =
          rawDetails as Record<string, unknown>;

        const actualDetails =
          responseObject.registeredUserDetails ??
          responseObject.userDetails ??
          responseObject.registrationDetails ??
          responseObject.user ??
          rawDetails;

        if (
          actualDetails &&
          typeof actualDetails === "object"
        ) {
          console.log(
            "[REGISTERED USER DETAILS]",
            actualDetails
          );


          setRegisteredUserDetails(
            actualDetails as RegisteredUserDetails
          );
        }
      } catch (error) {
        if (cancelled) return;

        console.error(
          "[Details] Failed to load registered user details:",
          error
        );
      }
    };

    void fetchRegisteredUserDetails();

    return () => {
      cancelled = true;
    };
  }, [token]);

  /*
  |--------------------------------------------------------------------------
  | LOAD CATEGORIES
  |--------------------------------------------------------------------------
  */

  useEffect(() => {
    let cancelled = false;

    const loadCategories = async () => {
      try {
        setLoadingCategories(true);
        setError("");

        const response = await fetch(`${API_URL}/bus/categories`, {
          method: "GET",
          cache: "no-store",
          headers: {
            ...(token ? { Authorization: `Bearer ${token}` } : {}),
            Accept: "application/json",
            "Cache-Control": "no-cache",
            Pragma: "no-cache",
          },
        });

        const result = await readApiResponse<Category[]>(
          response,
          "Failed to fetch categories",
        );

        const fetchedCategories = Array.isArray(result.data)
          ? result.data
          : [];

        if (cancelled) return;

        setCategories(fetchedCategories);
      } catch (err) {
        if (cancelled) return;

        console.error("[Details] Load categories error:", err);

        setError(
          err instanceof Error
            ? err.message
            : "Failed to fetch categories.",
        );

        setCategories([]);
      } finally {
        if (!cancelled) {
          setLoadingCategories(false);
        }
      }
    };

    void loadCategories();

    return () => {
      cancelled = true;
    };
  }, [token]);

  /*
  |--------------------------------------------------------------------------
  | INITIAL CATEGORY SELECTION
  |--------------------------------------------------------------------------
  */

  useEffect(() => {
    if (categories.length === 0) {
      setSelectedCategory(0);
      setSelectedSubCategory(0);
      setSubCategories([]);
      setFields([]);
      setVariants([]);
      setWdVariants([]);
      return;
    }

    setSelectedCategory(0);
    setSelectedSubCategory(0);
  }, [categories]);

  /*
  |--------------------------------------------------------------------------
  | LOAD SUBCATEGORIES
  |--------------------------------------------------------------------------
  */

  useEffect(() => {
    let cancelled = false;

    if (!currentCategory) {
      setSubCategories([]);
      setFields([]);
      setVariants([]);
      setWdVariants([]);
      setLoadingSubCategories(false);
      return;
    }

    if (currentCategory.code === "SEAL_SIGN_DETAILS") {
      setSubCategories([]);
      setFields([]);
      setVariants([]);
      setWdVariants([]);
      setLoadingSubCategories(false);

      return () => {
        cancelled = true;
      };
    }

    const loadSubCategories = async () => {
      try {
        setLoadingSubCategories(true);
        setError("");

        setSubCategories([]);
        setFields([]);
        setVariants([]);
        setWdVariants([]);

        const isManufacturerCategory =
          currentCategory.name.trim().toLowerCase() ===
          "manufacturer details";

        // Always load the selected category's subcategories.
        const categoryIds = [currentCategory.id];

        // Also load Manufacturer Plant Details subcategories
        // when Manufacturer Details is selected.
        if (
          isManufacturerCategory &&
          manufacturerPlantCategory &&
          manufacturerPlantCategory.id !== currentCategory.id
        ) {
          categoryIds.push(manufacturerPlantCategory.id);
        }

        const responses = await Promise.all(
          categoryIds.map(async (categoryId) => {
            const response = await fetch(
              `${API_URL}/bus/subcategories/category/${encodeURIComponent(
                categoryId
              )}`,
              {
                method: "GET",
                cache: "no-store",
                headers: {
                  ...(token
                    ? { Authorization: `Bearer ${token}` }
                    : {}),
                  Accept: "application/json",
                  "Cache-Control": "no-cache",
                  Pragma: "no-cache",
                },
              }
            );

            const result = await readApiResponse<SubCategory[]>(
              response,
              "Failed to fetch subcategories"
            );

            return Array.isArray(result.data) ? result.data : [];
          })
        );

        if (cancelled) return;

        // Keep Manufacturer Details first and append
        // Manufacturer Plant Details immediately after it.
        const fetchedSubCategories = responses.flatMap(
          (subCategoriesForCategory) =>
            [...subCategoriesForCategory].sort(
              (a, b) => a.displayOrder - b.displayOrder
            )
        );

        setSubCategories(fetchedSubCategories);

        setSubCategoryCategoryMap((previous) => ({
          ...previous,
          ...Object.fromEntries(
            fetchedSubCategories.map((subCategory) => [
              subCategory.id,
              subCategory.categoryId,
            ])
          ),
        }));

        // Select MD-1 first.
        setSelectedSubCategory(0);

      } catch (err) {
        if (cancelled) return;

        console.error("[Details] Load subcategories error:", err);

        setError(
          err instanceof Error
            ? err.message
            : "Failed to fetch subcategories."
        );

        setSubCategories([]);
        setFields([]);
        setVariants([]);
        setWdVariants([]);
      } finally {
        if (!cancelled) {
          setLoadingSubCategories(false);
        }
      }
    };

    void loadSubCategories();

    return () => {
      cancelled = true;
    };
  }, [
    currentCategory?.id,
    currentCategory?.code,
    currentCategory?.name,
    manufacturerPlantCategory?.id,
    token,
  ]);

  /*
  |--------------------------------------------------------------------------
  | LOAD FIELDS AND BACKEND VARIANT CONFIGURATION
  |--------------------------------------------------------------------------
  */

  useEffect(() => {
    let cancelled = false;

    if (!currentSubCategory) {
      setFields([]);
      setVariants([]);
      setWdVariants([]);
      setLoadingFields(false);
      return;
    }

    const loadFields = async () => {
      try {
        setLoadingFields(true);
        setError("");

        setFields([]);
        setVariants([]);
        setWdVariants([]);

        const response = await fetch(
          `${API_URL}/bus/fields/subcategory/${encodeURIComponent(
            currentSubCategory.id,
          )}`,
          {
            method: "GET",
            cache: "no-store",
            headers: {
              ...(token ? { Authorization: `Bearer ${token}` } : {}),
              Accept: "application/json",
              "Cache-Control": "no-cache",
              Pragma: "no-cache",
            },
          },
        );

        const result = await readApiResponse<FieldsApiData>(
          response,
          "Failed to fetch fields",
        );

        const responseData: FieldsApiData = result.data ?? {
          fields: [],
        };

        const fetchedFields = Array.isArray(responseData.fields)
          ? responseData.fields
          : [];

        const variantConfig =
          responseData.technologyVariantConfig ??
          responseData.variantConfig ??
          responseData;

        const fetchedVariants = Array.isArray(
          variantConfig.vehicleVariants,
        )
          ? variantConfig.vehicleVariants
          : [];

        const fetchedWdVariants = Array.isArray(
          variantConfig.wdVariants,
        )
          ? variantConfig.wdVariants
          : [];

        console.log("[BACKEND VARIANT CONFIG DEBUG]", {
          subCategoryId: currentSubCategory.id,
          subCategoryName: currentSubCategory.name,
          completeResponse: responseData,
          variantConfig,
          vehicleVariants: fetchedVariants,
          vehicleVariantCount: fetchedVariants.length,
          wdVariants: fetchedWdVariants,
          wdVariantCount: fetchedWdVariants.length,
        });

        console.log("[FIELDS API DEBUG]", {
          fields: fetchedFields,
          fieldNames: fetchedFields.map((field) => field.name),
        });

        if (cancelled) return;

        setFields(fetchedFields);
        setVariants(fetchedVariants);
        setWdVariants(fetchedWdVariants);

        // Initialize missing values only.
        setFormValues((previous) => {
          const existingValues =
            previous[currentSubCategory.id] || {};

          const updatedValues: SubCategoryValues = {
            ...existingValues,
          };

          fetchedFields.forEach((field) => {
            if (
              !Object.prototype.hasOwnProperty.call(
                updatedValues,
                field.name,
              )
            ) {
              updatedValues[field.name] =
                field.type === "checkbox" ? false : "";
            }
          });

          return {
            ...previous,
            [currentSubCategory.id]: updatedValues,
          };
        });
      } catch (err) {
        if (cancelled) return;

        console.error("[Details] Load fields error:", err);

        setError(
          err instanceof Error
            ? err.message
            : "Failed to fetch fields.",
        );

        setFields([]);
        setVariants([]);
        setWdVariants([]);
      } finally {
        if (!cancelled) {
          setLoadingFields(false);
        }
      }
    };

    void loadFields();

    return () => {
      cancelled = true;
    };
  }, [currentSubCategory?.id, token]);

  /*
|--------------------------------------------------------------------------
| AUTO-FILL REGISTERED USER DETAILS
|--------------------------------------------------------------------------
*/

  useEffect(() => {
    if (
      !registeredUserDetails ||
      !currentSubCategory ||
      loadingSubmission ||
      loadingFields ||
      fields.length === 0
    ) {
      return;
    }

    const subCategoryId = currentSubCategory.id;

    setFormValues((previous) => {
      const existingValues =
        previous[subCategoryId] || {};

      const updatedValues = {
        ...existingValues,
      };

      fields.forEach((field) => {
        const registeredValue = getRegisteredValue(
          field,
          registeredUserDetails
        );

        // Do not overwrite values already entered by the user.
        const currentValue = updatedValues[field.name];

        if (
          registeredValue !== undefined &&
          (
            currentValue === undefined ||
            currentValue === null ||
            String(currentValue).trim() === ""
          )
        ) {
          updatedValues[field.name] = registeredValue;

          console.log("[AUTO-FILL]", {
            subCategory: currentSubCategory.code,
            field: field.name,
            source: field.suggestionFrom || field.name,
            value: registeredValue,
          });
        }
      });

      return {
        ...previous,
        [subCategoryId]: updatedValues,
      };
    });
  }, [
    registeredUserDetails,
    currentSubCategory?.id,
    fields,
    loadingSubmission,
    loadingFields,
  ]);


  /*
  |--------------------------------------------------------------------------
  | FIELD CHANGE
  |--------------------------------------------------------------------------
  */

  const handleFieldChange = (
    name: string,
    value: string | boolean | number,
  ) => {
    if (!currentSubCategory) return;

    // Find the original field, including dynamic variant fields.
    const matchedField = fields.find(
      (field) =>
        name === field.name ||
        name.startsWith(`${field.name}_`),
    );

    // Prevent alphabets and special characters.
    if (
      matchedField?.validation?.numericOnly === true &&
      typeof value === "string" &&
      !/^\d*$/.test(value)
    ) {
      return;
    }

    const subCategoryId = currentSubCategory.id;

    setFormValues((previous) => {
      const existingValues = previous[subCategoryId] || {};

      const updatedValues: SubCategoryValues = {
        ...existingValues,
        [name]: value,
      };

      // When Passenger is selected, default Load Body to Fitted.
      if (
        subCategoryId === "vbd-1" &&
        name === "usage" &&
        value === "passenger"
      ) {
        if (!updatedValues.loadBody) {
          updatedValues.loadBody = "fitted";
        }
      }

      return {
        ...previous,
        [subCategoryId]: updatedValues,
      };
    });

    // Clear the error when the user corrects the field.
    setFieldErrors((previous) => {
      const updated = { ...previous };
      delete updated[name];
      return updated;
    });

    setError("");
  };
  const handleCancel = async () => {
    if (!currentSubCategory || !submissionId) return;

    if (!token) {
      setError("No stored token was found. Please sign in again.");
      return;
    }

    const subCategoryId = currentSubCategory.id;

    // Get all existing values for this subcategory.
    const existingSubCategoryValues =
      formValues[subCategoryId] || {};

    // Explicitly clear every existing field, including dynamic fields.
    const clearedSubCategoryValues: SubCategoryValues = {};

    Object.keys(existingSubCategoryValues).forEach((fieldName) => {
      const matchedField = fields.find(
        (field) =>
          fieldName === field.name ||
          fieldName.startsWith(`${field.name}_`),
      );

      clearedSubCategoryValues[fieldName] =
        matchedField?.type === "checkbox" ? false : "";
    });

    // Also include fields that may not yet have a value.
    fields.forEach((field) => {
      clearedSubCategoryValues[field.name] =
        field.type === "checkbox" ? false : "";

      // Clear dynamic technology variant fields.
      if (technologyFieldNames.includes(field.name)) {
        variants.forEach((variant) => {
          const dynamicFieldName = `${field.name}_${variant.id}`;

          clearedSubCategoryValues[dynamicFieldName] =
            field.type === "checkbox" ? false : "";
        });
      }

      // Clear dynamic weighment variant fields.
      if (weighmentFieldNames.includes(field.name)) {
        wdVariants.forEach((variant) => {
          const dynamicFieldName = `${field.name}_${variant.id}`;

          clearedSubCategoryValues[dynamicFieldName] =
            field.type === "checkbox" ? false : "";
        });
      }
    });

    const updatedValues: SubmissionFormValues = {
      ...formValues,
      [subCategoryId]: clearedSubCategoryValues,
    };

    try {
      setError("");

      const response = await fetch(
        `${API_URL}/bus/submissions/${encodeURIComponent(submissionId)}`,
        {
          method: "PATCH",
          cache: "no-store",
          headers: {
            Authorization: `Bearer ${token}`,
            Accept: "application/json",
            "Content-Type": "application/json",
            "Cache-Control": "no-cache",
          },
          body: JSON.stringify({
            values: updatedValues,
          }),
        },
      );

      await readApiResponse<Submission>(
        response,
        "Failed to clear form data",
      );

      // Update frontend only after the backend confirms success.
      setFormValues(updatedValues);
      setFieldErrors({});
      setError("");

      // Refresh the parent component's saved progress.
      await onSaved();

    } catch (err) {
      console.error("[Details] Error clearing subcategory:", err);

      setError(
        err instanceof Error
          ? err.message
          : "Failed to clear form data.",
      );
    }
  };

  /*
  |--------------------------------------------------------------------------
  | CATEGORY CHANGE
  |--------------------------------------------------------------------------
  */

  const handleCategoryChange = (index: number) => {
    if (index < 0 || index >= categories.length) return;

    setSelectedCategory(index);
    setSelectedSubCategory(0);
    setSubCategories([]);
    setFields([]);
    setVariants([]);
    setWdVariants([]);
    setError("");
  };

  /*
  |--------------------------------------------------------------------------
  | SUBCATEGORY CHANGE
  |--------------------------------------------------------------------------
  */

  const handleSubCategoryChange = (index: number) => {
    if (index < 0 || index >= subCategories.length) return;

    setSelectedSubCategory(index);
    setFields([]);
    setVariants([]);
    setWdVariants([]);
    setError("");
  };

  /*
  |--------------------------------------------------------------------------
  | DYNAMIC FIELD VALIDATION
  |--------------------------------------------------------------------------
  */

  const validateSingleField = (
    field: Field,
    fieldName: string,
    displayLabel: string,
    currentValues: SubCategoryValues,
  ): boolean => {
    const rawValue = currentValues[fieldName];

    // Checkbox validation
    if (field.type === "checkbox") {
      if (field.isRequired && rawValue !== true) {
        setError(`${displayLabel} is required.`);
        return false;
      }

      return true;
    }

    const value =
      rawValue === undefined || rawValue === null
        ? ""
        : String(rawValue).trim();

    // Required validation
    if (field.isRequired && value === "") {
      setError(`${displayLabel} is required.`);
      return false;
    }

    // Optional empty fields do not need further validation.
    if (value === "") {
      return true;
    }

    // Read validation directly from backend JSON.
    const validation = field.validation ?? {};

    // Minimum length validation
    if (
      typeof validation.minLength === "number" &&
      value.length < validation.minLength
    ) {
      setError(
        `${displayLabel} must contain at least ${validation.minLength} characters.`,
      );
      return false;
    }

    // Maximum length validation
    if (
      typeof validation.maxLength === "number" &&
      value.length > validation.maxLength
    ) {
      setError(
        `${displayLabel} cannot exceed ${validation.maxLength} characters.`,
      );
      return false;
    }

    // Email validation
    if (
      (validation.email === true || field.type === "email") &&
      !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value)
    ) {
      setError(`Please enter a valid ${displayLabel}.`);
      return false;
    }

    return true;
  };

  /*
  |--------------------------------------------------------------------------
  | VALIDATE CURRENT SUBCATEGORY
  |--------------------------------------------------------------------------
  */

  const validateCurrentFields = (): boolean => {
    if (!currentSubCategory) return false;

    const currentValues = {
      ...manufacturerSuggestions,
      ...(formValues[currentSubCategory.id] || {}),
    }; const errors: Record<string, string> = {};

    const technologyFieldNames = [
      "regenerativeBraking",
      "startStopSystem",
      "tyrePressureMonitoringSystem",
      "sixOrMoreSpeedTransmission",
      "anyOtherTechnology",
    ];

    const weighmentFieldNames = [
      "weights",
      "vehicleKerbWeight",
      "frontAxle1Weight",
      "frontAxle2Weight",
      "rearAxleWeight",
    ];

    fields.forEach((field) => {
      let fieldNames = [field.name];

      if (technologyFieldNames.includes(field.name)) {
        fieldNames = variants.map(
          (variant) => `${field.name}_${variant.id}`
        );
      }

      if (weighmentFieldNames.includes(field.name)) {
        fieldNames = wdVariants.map(
          (variant) => `${field.name}_${variant.id}`
        );
      }

      fieldNames.forEach((fieldName) => {
        const rawValue = currentValues[fieldName];

        const value =
          rawValue === undefined || rawValue === null
            ? ""
            : String(rawValue).trim();

        const validation = field.validation || {};
        // Manufacturer address must always contain a valid PIN code.
        const isManufacturerAddress =
          normalizeFieldName(field.name) ===
          normalizeFieldName("nameaddressmanufacture");

        if (isManufacturerAddress) {
          const hasValidPincode =
            /(?:^|\D)[1-9]\d{5}(?!\d)/.test(value);

          if (!hasValidPincode) {
            const message =
              "PIN code is required. Please enter a valid 6-digit PIN code.";

            errors[field.name] = message;
            errors[fieldName] = message;

            return;
          }
        }

        if (
          field.isRequired &&
          (field.type === "checkbox"
            ? rawValue !== true
            : value === undefined ||
            value === null ||
            String(value).trim() === "")
        ) {
          console.log("VALIDATION FAILED FIELD:", {
            fieldName,
            label: field.label,
            rawValue,
            value,
            isRequired: field.isRequired,
            validation: field.validation,
          });

          errors[fieldName] =
            field.placeholder || `${field.label} is required`;

          return;
        }

        if (!value) return;
        if (
          validation.numericOnly === true &&
          !/^\d+$/.test(value)
        ) {
          errors[fieldName] = "Only numbers are allowed";
          return;
        }

        if (
          typeof validation.minLength === "number" &&
          value.length < validation.minLength
        ) {
          errors[fieldName] =
            `Minimum ${validation.minLength} characters required`;
          return;
        }

        if (
          typeof validation.maxLength === "number" &&
          value.length > validation.maxLength
        ) {
          errors[fieldName] =
            `Maximum ${validation.maxLength} characters allowed`;
          return;
        }

        if (
          (validation.email === true || field.type === "email") &&
          !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value)
        ) {
          errors[fieldName] = "Enter a valid email address";
        }
      });

    });


    setFieldErrors(errors);

    if (Object.keys(errors).length > 0) {
      const firstError = Object.values(errors)[0];

      const isPinCodeError = Object.values(errors).some(
        (message) =>
          message.toLowerCase().includes("pin code")
      );

      if (isPinCodeError) {
        setError("");
        setStatusPopup({
          message: firstError,
          type: "error",
        });
      } else {
        setError(firstError);
      }

      return false;
    }

    setError("");
    return true;
  }

  /*
  |--------------------------------------------------------------------------
  | GET FIRST API VALIDATION ERROR
  |--------------------------------------------------------------------------
  */

  const getFirstErrorMessage = (
    errors: unknown,
  ): string | null => {
    if (!errors || typeof errors !== "object") {
      return null;
    }

    if (Array.isArray(errors)) {
      const first = errors[0];

      if (typeof first === "string") {
        return first;
      }

      return getFirstErrorMessage(first);
    }

    for (const value of Object.values(
      errors as Record<string, unknown>,
    )) {
      if (typeof value === "string") {
        return value;
      }

      const nested = getFirstErrorMessage(value);

      if (nested) return nested;
    }

    return null;
  };

  /*
  |--------------------------------------------------------------------------
  | SAVE REQUEST
  |--------------------------------------------------------------------------
  */

  const handleSave = useCallback(async () => {

    if (saving) return;

    if (!token) {
      setError("No stored token was found. Please sign in again.");
      return;
    }

    if (!submissionId) {
      setError("Request ID is missing.");
      return;
    }

    if (loadingFields || loadingSubCategories) {
      setError("Please wait until the fields finish loading.");
      return;
    }

    // IMPORTANT: Validate before calling the API.
    const isValid = validateCurrentFields();

    if (!isValid) {
      return;
    }

    try {
      setSaving(true);
      setError("");

      const completeValues = {
        ...formValues,
        [currentSubCategory.id]: {
          ...manufacturerSuggestions,
          ...(formValues[currentSubCategory.id] || {}),
        },
      };
      const response = await fetch(
        `${API_URL}/bus/submissions/${encodeURIComponent(
          submissionId,
        )}`,
        {
          method: "PATCH",
          cache: "no-store",
          headers: {
            Authorization: `Bearer ${token}`,
            Accept: "application/json",
            "Content-Type": "application/json",
            "Cache-Control": "no-cache",
          },
          body: JSON.stringify({
            values: completeValues,
          }),
        },
      );

      const result = await readApiResponse<Submission>(
        response,
        "Failed to save request",
      );

      const savedData = result.data;

      if (savedData && typeof savedData === "object") {
        setSubmission((previous) => {
          if (!previous) {
            return savedData as Submission;
          }

          return {
            ...previous,
            ...savedData,
            requestInfo: {
              ...previous.requestInfo,
              ...(savedData.requestInfo || {}),
            },
          };
        });
      }

      await onSaved();

      // Show success popup only after successful save.
      setDataSaved(true);
    } catch (err) {
      console.error("[Details] Save request error:", err);

      setError(
        err instanceof Error
          ? err.message
          : "Failed to save request.",
      );
    } finally {
      setSaving(false);
    }
  }, [
    formValues,
    fields,
    variants,
    wdVariants,
    currentSubCategory,
    manufacturerSuggestions,
    onSaved,
    saving,
    submissionId,
    token,
    loadingFields,
    loadingSubCategories,
  ]);

  /*
  |--------------------------------------------------------------------------
  | LOADING SCREEN
  |--------------------------------------------------------------------------
  */

  if (loadingCategories || loadingSubmission) {
    return (
      <div className="flex min-h-[60vh] items-center justify-center bg-slate-50">
        <div className="flex flex-col items-center gap-4">
          <div className="h-10 w-10 animate-spin rounded-full border-4 border-slate-200" />

          <p className="text-sm font-medium text-slate-500">
            {loadingSubmission
              ? "Loading request..."
              : "Loading form..."}
          </p>
        </div>
      </div>
    );
  }

  /*
  |--------------------------------------------------------------------------
  | PAGE
  |--------------------------------------------------------------------------
  */

  return (
    <div className="flex h-screen min-h-0 w-full overflow-hidden bg-[#f8fafc]">
      {/* LEFT SIDEBAR */}
      <div
        className={`
          hidden h-full shrink-0 overflow-hidden
          lg:flex
          transition-[width] duration-300 ease-in-out
          ${sidebarCollapsed ? "w-[76px]" : "w-[300px]"}
        `}
        onMouseEnter={() => setSidebarCollapsed(false)}
        onMouseLeave={() => setSidebarCollapsed(true)}
      >
        <Sidebar
          categories={categories}
          selectedCategory={selectedCategory}
          values={formValues}
          onCategoryChange={handleCategoryChange}
          collapsed={sidebarCollapsed}
        />
      </div>

      {/* RIGHT CONTENT */}
      <div className="flex h-full min-h-0 min-w-0 flex-1 flex-col overflow-hidden">
        {/* BLUE VEHICLE INFORMATION HEADER */}
        <div className="flex min-h-[90px] shrink-0 flex-wrap items-center gap-3 bg-[#205F8F] px-3 py-3 text-white sm:gap-8 sm:px-8 sm:py-5">
          
          <div className="h-12 w-12 shrink-0 overflow-hidden rounded-full border-2 border-yellow-400 bg-white sm:h-[70px] sm:w-[70px] sm:border-4">
            {/* <img
              src={getVehicleImageUrl(submission?.vehicleImage)}
              alt="Vehicle"
              className="h-full w-full rounded-full object-cover"
              onLoad={(event) => {
                console.log("[VEHICLE IMAGE SUCCESS]", {
                  imageURL: event.currentTarget.src,
                  naturalWidth: event.currentTarget.naturalWidth,
                  naturalHeight: event.currentTarget.naturalHeight,
                });
              }}
              onError={(event) => {
                console.error("[VEHICLE IMAGE FAILED]", {
                  imageURL: event.currentTarget.src,
                  error: "Browser could not load vehicle image",
                });

                event.currentTarget.onerror = null;
                event.currentTarget.src = Busimage;
              }}
            /> */}

            <img
              src={getVehicleImageUrl(submission?.vehicleImage)}
              alt="Vehicle"
              className="h-full w-full rounded-full object-cover"
              onError={(event) => {
                const defaultImage = getDefaultVehicleImageUrl();

                if (event.currentTarget.src !== defaultImage) {
                  event.currentTarget.src = defaultImage;
                }
              }}
            />
          </div>

          <div className="grid min-w-0 flex-1 grid-cols-2 gap-x-3 gap-y-3 sm:gap-x-8 sm:gap-y-4 md:grid-cols-4">
            <div>
              <p className="text-sm font-semibold">Vehicle Type</p>
              <p className="text-sm font-bold">
                {submission?.requestInfo?.vehicleType || "-"}
              </p>
            </div>

            <div>
              <p className="text-sm font-semibold">Category</p>
              <p className="text-sm font-bold">
                {submission?.requestInfo?.category || "-"}
              </p>
            </div>

            <div>
              <p className="text-sm font-semibold">Fuel</p>
              <p className="text-sm font-bold">
                {submission?.requestInfo?.fuelType || "-"}
              </p>
            </div>

            <div>
              <p className="text-sm font-semibold">Page</p>
              <p className="text-sm font-bold">
                {currentSubCategory?.categoryId
                  ? categories.find(
                    (category) =>
                      category.id === currentSubCategory.categoryId
                  )?.name || currentCategory?.name
                  : currentCategory?.name || "Manufacturer Details"}
              </p>
            </div>
          </div>
        </div>

        {/* MAIN FORM AREA */}

        <main
          ref={mainContentRef}
          className="min-h-0 w-full flex-1 overflow-x-hidden overflow-y-auto"
        >
          {currentCategory?.code !== "SEAL_SIGN_DETAILS" &&
            currentCategory?.code !== "ABBREVIATIONS" && (
              <div className="sticky top-0 z-[100] w-full bg-white px-5 shadow-sm">
                {loadingSubCategories ? (
                  <div className="py-4 text-sm text-slate-500">
                    Loading subcategories...
                  </div>
                ) : (
                  <SubCategories
                    categories={subCategories}
                    selectedCategory={selectedSubCategory}
                    values={formValues}
                    onCategoryChange={handleSubCategoryChange}
                  />
                )}
              </div>
            )}
          <div className="w-full px-5 pb-8 pt-6">
            {/* DEBUG INFORMATION */}

            {(() => {
              console.group("[Details - SealSign DEBUG]");
              console.log("Current Category:", currentCategory);
              console.log("Category Code:", currentCategory?.code);
              console.log(
                "Is Seal Sign Category:",
                currentCategory?.code === "SEAL_SIGN_DETAILS",
              );
              console.log("Submission ID:", submissionId);
              console.log("API URL:", API_URL);
              console.log("Token available:", Boolean(token));
              console.groupEnd();

              return null;
            })()}

            {currentCategory?.code === "SEAL_SIGN_DETAILS" ? (
              <SealSignDetails
                submissionId={submissionId}
                token={token}
                apiUrl={API_URL}
              />
            ) : currentCategory?.code === "ABBREVIATIONS" ? (
              <Abbreviation token={token} apiUrl={API_URL} />
            ) : (
              <>
                {/* SUBCATEGORY TABS */}

                {/* {loadingSubCategories ? (
                  <div className="px-4 py-4 text-sm text-slate-500">
                    Loading subcategories...
                  </div>
                ) : (
                  <SubCategories
                    categories={subCategories}
                    selectedCategory={selectedSubCategory}
                    values={formValues}
                    onCategoryChange={handleSubCategoryChange}
                  />
                )} */}

                {/* FORM CARD */}

                <div className="w-full rounded-b-lg rounded-tr-lg border border-[#e5e7eb] bg-white shadow-sm">
                  {/* FORM TITLE */}

                  <div className="border-b border-[#e5e7eb] px-6 py-6 sm:px-8">
                    <h2 className="text-xl font-semibold text-[#173b63]">
                      {categories.find(
                        (category) =>
                          category.id ===
                          (currentSubCategory?.categoryId ??
                            currentCategory?.id),
                      )?.name ||
                        currentCategory?.name ||
                        ""}
                    </h2>
                  </div>

                  {/* DYNAMIC FIELDS */}

                  {loadingFields ? (
                    <div className="py-8 text-sm text-slate-500">
                      Loading fields...
                    </div>
                  ) : fields.length > 0 ? (
                    <div className="min-w-0">
                      <FormFields
                        fields={fields}
                        variantconfig={variants}
                        wdVariants={wdVariants}
                        values={
                          currentSubCategory
                            ? formValues[currentSubCategory.id] || {}
                            : {}
                        }
                        suggestions={manufacturerSuggestions}
                        onChange={handleFieldChange}
                        fieldErrors={fieldErrors}
                      />
                    </div>
                  ) : (
                    <div className="py-8 text-sm text-slate-500">
                      No fields available.
                    </div>
                  )}

                  {/* ERROR MESSAGE */}

                  {error && (
                    <div
                      role="alert"
                      className="mt-6 rounded-lg border border-red-200 bg-red-50 p-3 text-sm text-red-700"
                    >
                      <p className="font-semibold">
                        Unable to complete request
                      </p>
                      <p className="mt-1">{error}</p>
                    </div>
                  )}


                  {/* FORM ACTIONS - DESKTOP ONLY */}
<div className="mt-6 hidden w-full px-6 pb-6 sm:block">
  <FormActions
    onCancel={handleCancel}
    onSave={() => void handleSave()}
    saving={saving}
  />
</div>
                </div>
              </>
            )}
          </div>
        </main>

        {/* MOBILE ACTIONS */}
        {/* <div className="sticky bottom-0 bg-white p-4 sm:hidden">
          <div className="flex gap-3">
            <button
              type="button"
              onClick={handleCancel}
              disabled={saving}
              className="flex-1 rounded-lg border border-slate-300 bg-white px-4 py-2.5 text-sm font-semibold text-slate-700"
            >
              Cancel
            </button>

            <button
              type="button"
              onClick={() => void handleSave()}
              disabled={saving}
              className="flex-1 rounded-lg bg-[#2875bd] px-4 py-2.5 text-sm font-semibold text-white disabled:opacity-50"
            >
              {saving ? "Saving..." : "Submit"}
            </button>
          </div>
        </div> */}
        {/* MOBILE ACTIONS */}
{currentCategory?.code !== "SEAL_SIGN_DETAILS" && (
  <div className="sticky bottom-0 z-50 w-full shrink-0 border-t border-gray-200 bg-white p-4 sm:hidden">
    <div className="grid w-full grid-cols-2 gap-3">

      {/* Cancel Button */}
      <button
        type="button"
        onClick={handleCancel}
        disabled={saving}
        className="!box-border !flex !h-12 !w-full !min-w-0 !items-center !justify-center !rounded-lg !border-2 !border-gray-500 !bg-white !px-3 !py-0 !text-center !text-base !font-semibold !leading-none !text-gray-900 !whitespace-nowrap hover:!bg-gray-100 disabled:!cursor-not-allowed disabled:!opacity-50"
      >
        Cancel
      </button>

      {/* Submit Button */}
      <button
        type="button"
        onClick={() => void handleSave()}
        disabled={saving}
        className="!box-border !flex !h-12 !w-full !min-w-0 !items-center !justify-center !rounded-lg !border-2 !border-[#2875bd] !bg-[#2875bd] !px-3 !py-0 !text-center !text-base !font-semibold !leading-none !text-white !whitespace-nowrap hover:!bg-blue-700 disabled:!cursor-not-allowed disabled:!opacity-50"
      >
        {saving ? "Saving..." : "Submit"}
      </button>

    </div>
  </div>
)}
      </div>

      {/* SUCCESS POPUP */}
      {dataSaved ? (
        <ApproveSuccess
          successMsg={successMsg}
          approved={dataSaved}
          onClose={() => setDataSaved(false)}
        />
      ) : null}
      {statusPopup && (
        <StatusPopup
          message={statusPopup.message}
          type={statusPopup.type}
          onClose={() => setStatusPopup(null)}
        />
      )}
    </div>
  );
};

export default Details;
