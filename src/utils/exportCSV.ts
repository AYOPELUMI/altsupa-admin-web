// function flattenObject(ob: any, prefix = "", result: any = {}): any {
//     for (const key in ob) {
//       if (Object.prototype.hasOwnProperty.call(ob, key)) {
//         const value = ob[key];
//         const newKey = prefix ? `${prefix}.${key}` : key;
//         if (value !== null && typeof value === "object") {
//           if (Array.isArray(value)) {
//             // For arrays, flatten each item with its index
//             value.forEach((item, index) => {
//               if (item !== null && typeof item === "object") {
//                 flattenObject(item, `${newKey}[${index}]`, result);
//               } else {
//                 result[`${newKey}[${index}]`] = item;
//               }
//             });
//           } else {
//             flattenObject(value, newKey, result);
//           }
//         } else {
//           result[newKey] = value;
//         }
//       }
//     }
//     return result;
//   }

//   // Function to export data as CSV. If filename isn't provided, it is generated based on the type.
//   export default function exportToCSV(
//     data: any,
//     type: string,
//     filename?: string
//   ) {
//     // Determine final filename based on type if not provided
//     const finalFileName =
//       filename ||
//       (type === "workOrder" ? "work order.csv" : `${type}.csv`);

//     let csvContent = "";
//     // Ensure data is an array
//     const dataArray = Array.isArray(data) ? data : [data];

//     // Flatten each item in the data array
//     const flatData = dataArray.map((item) => flattenObject(item));

//     // Collect all unique headers
//     const headersSet = new Set<string>();
//     flatData.forEach((item) => {
//       Object.keys(item).forEach((key) => headersSet.add(key));
//     });
//     const headers = Array.from(headersSet);
//     csvContent += headers.join(",") + "\n";

//     // Escape CSV values if needed
//     const escapeCSV = (value: any) => {
//       if (value === null || value === undefined) return "";
//       let str = String(value);
//       if (str.includes(",") || str.includes('"') || str.includes("\n")) {
//         str = '"' + str.replace(/"/g, '""') + '"';
//       }
//       return str;
//     };

//     // Create each row
//     flatData.forEach((item) => {
//       const row = headers.map((header) => escapeCSV(item[header])).join(",");
//       csvContent += row + "\n";
//     });

//     // Create a blob and trigger the download
//     const blob = new Blob([csvContent], { type: "text/csv;charset=utf-8;" });
//     const link = document.createElement("a");
//     const url = URL.createObjectURL(blob);
//     link.setAttribute("href", url);
//     link.setAttribute("download", finalFileName);
//     link.style.visibility = "hidden";
//     document.body.appendChild(link);
//     link.click();
//     document.body.removeChild(link);
//   }
// ---- CONFIG ----
const EXCLUDED_KEYS = new Set([
  // "id",
  // "user_id",
  // "order_id",
  // "transaction_id"

  ""]);

const isIdKey = (key: string) =>
  EXCLUDED_KEYS.has(key.toLowerCase());

// Optional: custom header labels
const HEADER_LABELS: Record<string, string> = {
  "user.name": "User Name",
  "user.email": "User Email",
  "amount_paid": "Amount Paid",
};
function formatHeader(
  key: string,
  uppercase = false
) {
  const withSpaces = key
    // replace dots & underscores with space
    .replace(/[._]/g, " ")
    // camelCase → space before capital
    .replace(/([a-z])([A-Z])/g, "$1 $2")
    // collapse extra spaces
    .replace(/\s+/g, " ")
    .trim();

  return uppercase
    ? withSpaces.toUpperCase()
    : withSpaces.replace(/\b\w/g, (c) => c.toUpperCase());
}


// ---- FLATTEN ----
function flattenObject(
  obj: any,
  prefix = "",
  result: Record<string, any> = {}
) {
  for (const key in obj) {
    if (!Object.prototype.hasOwnProperty.call(obj, key)) continue;
    if (isIdKey(key)) continue;

    const value = obj[key];
    const newKey = prefix ? `${prefix}.${key}` : key;

    if (Array.isArray(value)) {
      // Convert arrays to pipe-separated values
      result[newKey] = value
        .map((v) =>
          typeof v === "object" && v !== null
            ? JSON.stringify(v)
            : v
        )
        .join("|");
      continue;
    }

    if (value !== null && typeof value === "object") {
      flattenObject(value, newKey, result);
    } else {
      result[newKey] = value;
    }
  }
  return result;
}

// ---- CSV EXPORT ----
export default function exportToCSV(
  data: any,
  type: string,
  filename?: string
) {
  const finalFileName = filename ?? `${type}.csv`;
  const dataArray = Array.isArray(data) ? data : [data];

  const flatData = dataArray.map((item) => flattenObject(item));

  // Collect ordered headers
  const headers = Array.from(
    new Set(
      flatData.flatMap((row) => Object.keys(row))
    )
  ).sort(); // consistent ordering

  const escapeCSV = (value: any) => {
    if (value === null || value === undefined) return "";
    let str = String(value);
    if (/[",\n]/.test(str)) {
      str = `"${str.replace(/"/g, '""')}"`;
    }
    return str;
  };

  let csvContent = "";

  // Human-readable headers
  csvContent +=
    headers.map((h) => formatHeader(h, false)).join(",") + "\n";

  // Rows
  flatData.forEach((row) => {
    csvContent +=
      headers.map((h) => escapeCSV(row[h])).join(",") + "\n";
  });

  // Download
  const blob = new Blob([csvContent], {
    type: "text/csv;charset=utf-8;",
  });

  const link = document.createElement("a");
  const url = URL.createObjectURL(blob);

  link.href = url;
  link.download = finalFileName;
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
}

//alternative
// function flattenObject(ob: any, prefix = "", result: any = {}): any {
//   for (const key in ob) {
//     if (Object.prototype.hasOwnProperty.call(ob, key)) {
//       const value = ob[key];
//       const newKey = prefix ? `${prefix}.${key}` : key;
//       if (value !== null && typeof value === "object") {
//         // Instead of flattening further, store as a JSON string if it's not a plain object.
//         // Optionally, you could add logic here to decide when to flatten versus stringify.
//         result[newKey] = JSON.stringify(value);
//       } else {
//         result[newKey] = value;
//       }
//     }
//   }
//   return result;
// }

// // Function to export data as CSV. If filename isn't provided, it is generated based on the type.
// export default function exportToCSV(
//   data: any,
//   type: string,
//   filename?: string
// ) {
//   // Determine final filename based on type if not provided
//   const finalFileName =
//     filename || (type === "workOrder" ? "work order.csv" : `${type}.csv`);

//   let csvContent = "";
//   // Ensure data is an array
//   const dataArray = Array.isArray(data) ? data : [data];

//   // Flatten each item in the data array
//   const flatData = dataArray.map((item) => flattenObject(item));

//   // Collect all unique headers
//   const headersSet = new Set<string>();
//   flatData.forEach((item) => {
//     Object.keys(item).forEach((key) => headersSet.add(key));
//   });
//   const headers = Array.from(headersSet);
//   csvContent += headers.join(",") + "\n";

//   // Escape CSV values if needed
//   const escapeCSV = (value: any) => {
//     if (value === null || value === undefined) return "";
//     let str = String(value);
//     if (str.includes(",") || str.includes('"') || str.includes("\n")) {
//       str = '"' + str.replace(/"/g, '""') + '"';
//     }
//     return str;
//   };

//   // Create each row
//   flatData.forEach((item) => {
//     const row = headers.map((header) => escapeCSV(item[header])).join(",");
//     csvContent += row + "\n";
//   });

//   // Create a blob and trigger the download
//   const blob = new Blob([csvContent], { type: "text/csv;charset=utf-8;" });
//   const link = document.createElement("a");
//   const url = URL.createObjectURL(blob);
//   link.setAttribute("href", url);
//   link.setAttribute("download", finalFileName);
//   link.style.visibility = "hidden";
//   document.body.appendChild(link);
//   link.click();
//   document.body.removeChild(link);
// }


// Helper to convert flattened keys into nested objects/arrays
export function unflatten(obj: Record<string, any>) {
  const result: Record<string, any> = {};

  for (const flatKey in obj) {
    const value = obj[flatKey];
    const segments = flatKey.split('.');
    let current = result;

    segments.forEach((segment, idx) => {
      const arrayMatch = segment.match(/^(.+)\[(\d+)\]$/);
      const isLast = idx === segments.length - 1;

      if (arrayMatch) {
        const key = arrayMatch[1];
        const index = parseInt(arrayMatch[2], 10);
        current[key] = current[key] || [];

        if (isLast) {
          current[key][index] = value;
        } else {
          current[key][index] = current[key][index] || {};
          current = current[key][index];
        }
      } else {
        // plain object key
        const key = segment;
        if (isLast) {
          current[key] = value;
        } else {
          current[key] = current[key] || {};
          current = current[key];
        }
      }
    });
  }

  return result;
}
