
import { useEffect, useState, useMemo } from "react";
import {
  Plus,
  RefreshCw,
  X,
  Pencil,
  Trash2,
  Search,
  Filter,
} from "lucide-react";

import api from "../services/api";

// Initial form values
const initialForm = {
  REGION: "",
  PROVINCE: "",
  RTO: "",
  PRODUCT: "",
  SALES: "",
  ACTUAL_CHURN: "",
  NG_ACH: "",
  NG_TARGET: "",
  NG_ACH_RATE: "",
  MONTH: "",
};

// Form fields
const fields = [
  { name: "REGION", label: "Region", type: "text", maxLength: 100 },
  { name: "PROVINCE", label: "Province", type: "text", maxLength: 100 },
  { name: "RTO", label: "RTO", type: "text", maxLength: 50 },
  { name: "PRODUCT", label: "Product", type: "text", maxLength: 100 },
  { name: "SALES", label: "Sales", type: "number" },
  { name: "ACTUAL_CHURN", label: "Actual Churn", type: "number" },
  { name: "NG_ACH", label: "NG Achievement", type: "number" },
  { name: "NG_TARGET", label: "NG Target", type: "number" },
  { name: "NG_ACH_RATE", label: "NG Achievement Rate", type: "number" },
  { name: "MONTH", label: "Month", type: "text", maxLength: 30, optional: true },
];

function Records() {
  const [records, setRecords] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  const [showModal, setShowModal] = useState(false);
  const [editingId, setEditingId] = useState(null);
  const [formData, setFormData] = useState({ ...initialForm });
  const [formErrors, setFormErrors] = useState({});
  const [saving, setSaving] = useState(false);

  // Search and filter states
  const [searchTerm, setSearchTerm] = useState("");
  const [productFilter, setProductFilter] = useState("");
  const [monthFilter, setMonthFilter] = useState("");

  // Fetch records from Django API
  const fetchRecords = async () => {
    try {
      setLoading(true);

      const response = await api.get("mi-net-growth/");

      setRecords(response.data);
      setError("");
    } catch (err) {
      console.error("Fetch error:", err);
      setError("Unable to load records. Please check the backend server.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchRecords();
  }, []);

  // Search and filter logic
  const filteredRecords = useMemo(() => {
    return records.filter((record) => {
      const search = searchTerm.toLowerCase().trim();

      const matchesSearch =
        String(record.REGION || "").toLowerCase().includes(search) ||
        String(record.PROVINCE || "").toLowerCase().includes(search) ||
        String(record.RTO || "").toLowerCase().includes(search);

      const matchesProduct =
        !productFilter || record.PRODUCT === productFilter;

      const matchesMonth =
        !monthFilter || record.MONTH === monthFilter;

      return matchesSearch && matchesProduct && matchesMonth;
    });
  }, [records, searchTerm, productFilter, monthFilter]);

  // Unique products and months
  const products = [
    ...new Set(records.map((record) => record.PRODUCT).filter(Boolean)),
  ];

  const months = [
    ...new Set(records.map((record) => record.MONTH).filter(Boolean)),
  ];

  // Clear filters
  const clearFilters = () => {
    setSearchTerm("");
    setProductFilter("");
    setMonthFilter("");
  };

  // Handle input changes
  const handleChange = (e) => {
    const { name, value } = e.target;

    setFormData((previous) => ({
      ...previous,
      [name]: value,
    }));

    // Clear the field error when user edits it
    setFormErrors((previous) => ({
      ...previous,
      [name]: "",
    }));

    setError("");
  };

  // Open Add Record modal
  const openAddModal = () => {
    setEditingId(null);
    setFormData({ ...initialForm });
    setFormErrors({});
    setError("");
    setSuccess("");
    setShowModal(true);
  };

  // Open Edit Record modal
  const openEditModal = (record) => {
    setEditingId(record.ID);

    const editData = {};

    fields.forEach((field) => {
      editData[field.name] = record[field.name] ?? "";
    });

    setFormData(editData);
    setFormErrors({});
    setError("");
    setSuccess("");
    setShowModal(true);
  };

  // Close modal
  const closeModal = () => {
    if (saving) return;

    setShowModal(false);
    setFormErrors({});
    setError("");
  };

  // Validate form
  const validateForm = () => {
    const errors = {};

    // Required fields
    const requiredFields = [
      "REGION",
      "PROVINCE",
      "RTO",
      "PRODUCT",
      "SALES",
      "ACTUAL_CHURN",
      "NG_ACH",
      "NG_TARGET",
      "NG_ACH_RATE",
    ];

    // Check required fields
    requiredFields.forEach((field) => {
      const value = String(formData[field] ?? "").trim();

      if (!value) {
        errors[field] = "This field is required.";
      }
    });

    // Text field maximum lengths
    fields.forEach((field) => {
      if (field.type !== "text") return;

      const value = String(formData[field.name] ?? "").trim();

      if (value.length > field.maxLength) {
        errors[field.name] =
          `Maximum ${field.maxLength} characters allowed.`;
      }
    });

    // Numeric validation
    const numericFields = [
      "SALES",
      "ACTUAL_CHURN",
      "NG_ACH",
      "NG_TARGET",
      "NG_ACH_RATE",
    ];

    numericFields.forEach((field) => {
      const value = String(formData[field] ?? "").trim();

      // Required validation is handled above
      if (!value) return;

      // Only non-negative numbers with up to 2 decimal places
      if (!/^\d+(\.\d{1,2})?$/.test(value)) {
        errors[field] =
          "Enter a valid number with up to 2 decimal places.";
        return;
      }

      const number = Number(value);

      if (!Number.isFinite(number)) {
        errors[field] = "Enter a valid number.";
        return;
      }

      // DecimalField(max_digits=10, decimal_places=2)
      if (number > 99999999.99) {
        errors[field] =
          "Maximum allowed value is 99,999,999.99.";
      }
    });

    return errors;
  };

  // Add or Update record
  const handleSubmit = async (e) => {
    e.preventDefault();

    // Run validation before API request
    const validationErrors = validateForm();

    setFormErrors(validationErrors);

    if (Object.keys(validationErrors).length > 0) {
      setError("Please correct the highlighted fields.");
      return;
    }

    try {
      setSaving(true);
      setError("");

      const payload = {
        ...formData,
        REGION: formData.REGION.trim(),
        PROVINCE: formData.PROVINCE.trim(),
        RTO: formData.RTO.trim(),
        PRODUCT: formData.PRODUCT.trim(),
        SALES: Number(formData.SALES),
        ACTUAL_CHURN: Number(formData.ACTUAL_CHURN),
        NG_ACH: Number(formData.NG_ACH),
        NG_TARGET: Number(formData.NG_TARGET),
        NG_ACH_RATE: Number(formData.NG_ACH_RATE),
        MONTH: formData.MONTH.trim() || null,
      };

      if (editingId !== null) {
        await api.put(`mi-net-growth/${editingId}/`, payload);
        setSuccess("Record updated successfully!");
      } else {
        await api.post("mi-net-growth/", payload);
        setSuccess("New record added successfully!");
      }

      setShowModal(false);
      setFormData({ ...initialForm });
      setFormErrors({});
      setEditingId(null);

      await fetchRecords();
    } catch (err) {
      console.error("Save error:", err.response?.data || err);

      const apiError = err.response?.data;

      if (apiError && typeof apiError === "object") {
        const backendErrors = {};

        Object.entries(apiError).forEach(([field, messages]) => {
          if (field === "detail") {
            setError(String(messages));
            return;
          }

          const message = Array.isArray(messages)
            ? messages.join(", ")
            : String(messages);

          // Display field-specific errors
          if (fields.some((item) => item.name === field)) {
            backendErrors[field] = message;
          } else {
            setError((previous) =>
              previous
                ? `${previous} | ${field}: ${message}`
                : `${field}: ${message}`
            );
          }
        });

        setFormErrors((previous) => ({
          ...previous,
          ...backendErrors,
        }));

        if (
          Object.keys(backendErrors).length > 0 &&
          !Object.keys(apiError).some((key) => key === "detail")
        ) {
          setError("Please check the highlighted fields.");
        }
      } else {
        setError("Unable to save record. Please try again.");
      }
    } finally {
      setSaving(false);
    }
  };

  // Delete record
  const handleDelete = async (id) => {
    const confirmed = window.confirm(
      `Are you sure you want to delete record ID ${id}?`
    );

    if (!confirmed) return;

    try {
      setError("");
      setSuccess("");

      await api.delete(`mi-net-growth/${id}/`);

      setSuccess(`Record ID ${id} deleted successfully!`);

      await fetchRecords();
    } catch (err) {
      console.error("Delete error:", err);
      setError("Unable to delete record. Please try again.");
    }
  };

  const inputClass =
    "w-full rounded-lg border border-slate-300 px-3 py-2.5 text-sm outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-100";

  return (
    <div className="p-8">

      {/* Page Header */}
      <div className="mb-6 flex flex-wrap items-center justify-between gap-4">
        <div>
          <h2 className="text-2xl font-bold text-slate-800">
            MI Net Growth Records
          </h2>

          <p className="mt-2 text-slate-500">
            Manage all MI Net Growth records.
          </p>
        </div>

        <div className="flex gap-3">
          <button
            onClick={fetchRecords}
            disabled={loading}
            className="flex items-center gap-2 rounded-lg border border-slate-300 bg-white px-4 py-2.5 text-sm font-medium text-slate-700 hover:bg-slate-100 disabled:opacity-50"
          >
            <RefreshCw size={17} />
            Refresh
          </button>

          <button
            onClick={openAddModal}
            className="flex items-center gap-2 rounded-lg bg-blue-600 px-4 py-2.5 text-sm font-medium text-white hover:bg-blue-700"
          >
            <Plus size={18} />
            Add Record
          </button>
        </div>
      </div>

      {/* Success Message */}
      {success && (
        <div className="mb-4 rounded-lg bg-green-50 p-3 text-sm text-green-700">
          {success}
        </div>
      )}

      {/* General Error Message */}
      {error && !showModal && (
        <div className="mb-4 rounded-lg bg-red-50 p-3 text-sm text-red-700">
          {error}
        </div>
      )}

      {/* Search and Filter Section */}
      <div className="mb-5 rounded-xl border border-slate-200 bg-white p-5">

        <div className="mb-4 flex items-center gap-2">
          <Filter size={19} className="text-blue-600" />

          <h3 className="font-semibold text-slate-800">
            Search & Filter Records
          </h3>
        </div>

        <div className="grid grid-cols-1 gap-4 md:grid-cols-4">

          {/* Search */}
          <div className="relative">
            <Search
              size={18}
              className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400"
            />

            <input
              type="text"
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              placeholder="Search Region, Province or RTO..."
              className="w-full rounded-lg border border-slate-300 py-2.5 pl-10 pr-3 text-sm outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-100"
            />
          </div>

          {/* Product Filter */}
          <select
            value={productFilter}
            onChange={(e) => setProductFilter(e.target.value)}
            className="rounded-lg border border-slate-300 px-4 py-2.5 text-sm outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-100"
          >
            <option value="">All Products</option>

            {products.map((product) => (
              <option key={product} value={product}>
                {product}
              </option>
            ))}
          </select>

          {/* Month Filter */}
          <select
            value={monthFilter}
            onChange={(e) => setMonthFilter(e.target.value)}
            className="rounded-lg border border-slate-300 px-4 py-2.5 text-sm outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-100"
          >
            <option value="">All Months</option>

            {months.map((month) => (
              <option key={month} value={month}>
                {month}
              </option>
            ))}
          </select>

          {/* Clear Filters */}
          <button
            onClick={clearFilters}
            className="rounded-lg border border-slate-300 px-4 py-2.5 text-sm font-medium text-slate-700 hover:bg-slate-100"
          >
            Clear Filters
          </button>

        </div>

        <p className="mt-4 text-sm text-slate-500">
          Showing {filteredRecords.length} of {records.length} records
        </p>
      </div>

      {/* Records Table */}
      <div className="overflow-x-auto rounded-xl border border-slate-200 bg-white">

        {loading ? (
          <p className="p-8 text-center text-slate-500">
            Loading records...
          </p>
        ) : (
          <table className="w-full text-left text-sm">

            <thead className="bg-slate-100 text-slate-600">
              <tr>
                {[
                  "ID",
                  "Region",
                  "Province",
                  "RTO",
                  "Product",
                  "Sales",
                  "Actual Churn",
                  "NG Achievement",
                  "NG Target",
                  "NG Achievement Rate",
                  "Month",
                  "Actions",
                ].map((heading) => (
                  <th
                    key={heading}
                    className="whitespace-nowrap px-4 py-3"
                  >
                    {heading}
                  </th>
                ))}
              </tr>
            </thead>

            <tbody>
              {filteredRecords.length > 0 ? (
                filteredRecords.map((record) => (
                  <tr
                    key={record.ID}
                    className="border-t hover:bg-slate-50"
                  >
                    <td className="px-4 py-3">{record.ID}</td>
                    <td className="px-4 py-3">{record.REGION}</td>
                    <td className="px-4 py-3">{record.PROVINCE}</td>
                    <td className="px-4 py-3">{record.RTO}</td>
                    <td className="px-4 py-3">{record.PRODUCT}</td>
                    <td className="px-4 py-3">{record.SALES}</td>
                    <td className="px-4 py-3">{record.ACTUAL_CHURN}</td>
                    <td className="px-4 py-3">{record.NG_ACH}</td>
                    <td className="px-4 py-3">{record.NG_TARGET}</td>
                    <td className="px-4 py-3">{record.NG_ACH_RATE}</td>
                    <td className="px-4 py-3">{record.MONTH || "-"}</td>

                    {/* Action Buttons */}
                    <td className="px-4 py-3">
                      <div className="flex items-center gap-2">

                        <button
                          onClick={() => openEditModal(record)}
                          title="Edit Record"
                          className="rounded-lg bg-blue-50 p-2 text-blue-600 hover:bg-blue-100"
                        >
                          <Pencil size={17} />
                        </button>

                        <button
                          onClick={() => handleDelete(record.ID)}
                          title="Delete Record"
                          className="rounded-lg bg-red-50 p-2 text-red-600 hover:bg-red-100"
                        >
                          <Trash2 size={17} />
                        </button>

                      </div>
                    </td>
                  </tr>
                ))
              ) : (
                <tr>
                  <td
                    colSpan="12"
                    className="px-4 py-8 text-center text-slate-500"
                  >
                    No records found matching your search.
                  </td>
                </tr>
              )}
            </tbody>

          </table>
        )}
      </div>

      {/* Records Count */}
      <p className="mt-4 text-sm text-slate-500">
        Showing {filteredRecords.length} of {records.length} Records
      </p>

      {/* Add / Edit Modal */}
      {showModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4">

          <div className="max-h-[90vh] w-full max-w-2xl overflow-y-auto rounded-xl bg-white shadow-xl">

            {/* Modal Header */}
            <div className="sticky top-0 flex items-center justify-between border-b bg-white p-5">

              <div>
                <h3 className="text-xl font-bold text-slate-800">
                  {editingId !== null ? "Edit Record" : "Add New Record"}
                </h3>

                <p className="mt-1 text-sm text-slate-500">
                  {editingId !== null
                    ? `Update record ID ${editingId}.`
                    : "Enter the MI Net Growth details below."}
                </p>
              </div>

              <button
                type="button"
                onClick={closeModal}
                disabled={saving}
                className="rounded-lg p-2 text-slate-500 hover:bg-slate-100 disabled:opacity-50"
              >
                <X size={22} />
              </button>

            </div>

            {/* Modal Form */}
            <form onSubmit={handleSubmit} noValidate className="p-5">

              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">

                {fields.map((field) => (
                  <div key={field.name}>

                    <label className="mb-2 block text-sm font-medium text-slate-700">
                      {field.label}

                      {!field.optional && (
                        <span className="text-red-500"> *</span>
                      )}
                    </label>

                    <input
                      type={field.type}
                      name={field.name}
                      value={formData[field.name]}
                      onChange={handleChange}
                      required={!field.optional}
                      maxLength={
                        field.type === "text"
                          ? field.maxLength
                          : undefined
                      }
                      min={field.type === "number" ? 0 : undefined}
                      max={
                        field.type === "number"
                          ? 99999999.99
                          : undefined
                      }
                      step={field.type === "number" ? "0.01" : undefined}
                      placeholder={`Enter ${field.label}`}
                      aria-invalid={Boolean(formErrors[field.name])}
                      aria-describedby={
                        formErrors[field.name]
                          ? `${field.name}-error`
                          : undefined
                      }
                      className={`w-full rounded-lg border px-3 py-2.5 text-sm outline-none focus:ring-2 ${
                        formErrors[field.name]
                          ? "border-red-500 focus:border-red-500 focus:ring-red-100"
                          : "border-slate-300 focus:border-blue-500 focus:ring-blue-100"
                      }`}
                    />

                    {/* Field Validation Message */}
                    {formErrors[field.name] && (
                      <p
                        id={`${field.name}-error`}
                        className="mt-1 text-xs text-red-600"
                      >
                        {formErrors[field.name]}
                      </p>
                    )}

                  </div>
                ))}

              </div>

              {/* Form Error */}
              {error && (
                <p className="mt-4 rounded-lg bg-red-50 p-3 text-sm text-red-600">
                  {error}
                </p>
              )}

              {/* Modal Footer */}
              <div className="mt-6 flex justify-end gap-3 border-t pt-5">

                <button
                  type="button"
                  onClick={closeModal}
                  disabled={saving}
                  className="rounded-lg border border-slate-300 px-5 py-2.5 text-sm font-medium text-slate-700 hover:bg-slate-100 disabled:opacity-50"
                >
                  Cancel
                </button>

                <button
                  type="submit"
                  disabled={saving}
                  className="rounded-lg bg-blue-600 px-5 py-2.5 text-sm font-medium text-white hover:bg-blue-700 disabled:opacity-50"
                >
                  {saving
                    ? "Saving..."
                    : editingId !== null
                      ? "Update Record"
                      : "Save Record"}
                </button>

                
                <button
                  type="submit"
                  disabled={saving}
                  className="rounded-lg bg-blue-600 px-5 py-2.5 text-sm font-medium text-white hover:bg-blue-700 disabled:opacity-50"
                >
                  {saving
                    ? "Saving..."
                    : editingId !== null
                      ? "Update Record"
                      : "Save Record"}
                </button>

              </div>

            </form>
          </div>
        </div>
      )}

    </div>
  );
}

export default Records;
