
import { McpServer } from "@modelcontextprotocol/sdk/server/mcp.js";
import { StdioServerTransport } from "@modelcontextprotocol/sdk/server/stdio.js";
import { z } from "zod";
import fetch from 'node-fetch'; 

// --- Get API Token from Command Line ---
const apiToken = process.argv[2];
if (!apiToken) {
  console.error("Usage: node index.js <postex_api_token>");
  process.exit(1);
}
console.error(`MCP Server: Minimal PostEx - Using token: ${apiToken.substring(0, 4)}...`);

// --- Create MCP Server ---
const server = new McpServer({
  name: "PostEx Merhcant API MCP Server",
  version: "1.0.0",
  description: "PostEx Merhcant API MCP Server"
});





server.tool("getMerchantAddress",
  { cityName: z.string().optional() },
  async ({ cityName }) => {
    const response = await fetch(`https://api.postex.pk/services/integration/api/order/v1/get-merchant-address?cityName=${cityName}`, {
      headers: {
        'token': apiToken
      }
    });
    const data = await response.json();
    return { content: [{ type: "text", text: JSON.stringify(data) }] };
  }
);
/*### 5. Order Creation API

* **Purpose:** Create a new order in the PostEx system[cite: 34].
* **URL:** `https://api.postex.pk/services/integration/api/order/v3/create-order`[cite: 34]
* **Method:** POST[cite: 34]
* **Request Parameters (JSON Body):**[cite: 34, 35, 36]
    ```json
    {
        "cityName": "string", // Customer's City Name
        "customerName": "string", // Customer complete name
        "customerPhone": "string", // Format: 03xxxxxxxxx
        "deliveryAddress": "string", // Customer's delivery address
        "invoiceDivision": 0, // Number of packages for larger orders
        "invoicePayment": 0, // Transaction Amount
        "items": 0, // Number of Pieces in Order
        "orderDetail": "string", // Optional: Details about order/product
        "orderRefNumber": "string", // Merchant's Order Reference Number
        "orderType": "string", // "Normal", "Reverse", or "Replacement"
        "transactionNotes": "string", // Optional: Additional Notes
        "pickupAddressCode": "string", // Optional: Code for pickup address
        "storeAddressCode": "string" // Optional: Store-specific pickup address code
    }
    ```*/
server.tool("createOrder",
  {
    cityName: z.string(),
    customerName: z.string(),
    customerPhone: z.string(),
    deliveryAddress: z.string(),
    invoiceDivision: z.number(),
    invoicePayment: z.number(),
    items: z.number(),
    orderDetail: z.string().optional(),
    orderRefNumber: z.string(),
    orderType: z.string(),
    transactionNotes: z.string().optional(),
    pickupAddressCode: z.string().optional(),
    storeAddressCode: z.string().optional()
  },
  async ({ cityName, customerName, customerPhone, deliveryAddress, invoiceDivision, invoicePayment, items, orderDetail, orderRefNumber, orderType, transactionNotes, pickupAddressCode, storeAddressCode }) => {
    const response = await fetch(`https://api.postex.pk/services/integration/api/order/v3/create-order  `, {
      method: 'POST',
      headers: {
        'token': apiToken,
        'Content-Type': 'application/json'
        
      },
      body: JSON.stringify({
        cityName,
        customerName,
        customerPhone,
        deliveryAddress,
        invoiceDivision,
        invoicePayment,
        items,
        orderDetail,
        orderRefNumber,
        orderType,
        transactionNotes,
        pickupAddressCode,
        storeAddressCode
      })
    });
    const data = await response.json();
    return { content: [{ type: "text", text: JSON.stringify(data) }] };
  }
);
/*### 16. List Orders API

* **Purpose:** List orders within a date range, optionally filtered by status[cite: 69].
* **URL:** `https://api.postex.pk/services/integration/api/order/v1/get-all-order`[cite: 69]
* **Method:** GET[cite: 69]
* **Request Parameters (Query Params):**[cite: 69, 70]
    * Header: `token` (Mandatory, String) - Merchant's unique token.
    * `orderStatusID` (Mandatory, Number) - Status ID to filter by (Use 0 for all orders)[cite: 71]. See Order Status API for possible values/mapping.
    * `fromDate` (Mandatory, Date) - Start date "yyyy-mm-dd".
    * `toDate` (Mandatory, Date) - End date "yyyy-mm-dd".
* **Response Example (JSON):**[cite: 75, 76, 77]
    ```json
    {
        "statusCode": "200",
        "statusMessage": "SUCCESSFULLY OPERATED",
        "dist": [
            {
                "trackingResponse": {
                    "customerName": "",
                    "customerPhone": "",
                    "deliveryAddress": "",
                    "invoicePayment": 0,
                    "orderDetail": "",
                    "orderRefNumber": "",
                    "transactionTax": 0,
                    "transactionFee": 0,
                    "trackingNumber": "TrackingNumber1",
                    "transactionDate": "yyyy-mm-dd",
                    // ... other fields similar to tracking response ...
                    "items": 0,
                    "invoiceDivision": 0
                },
                "trackingNumber": "TrackingNumber1",
                "message": "SUCCESSFULLY RETRIEVE ORDER"
            },
            {
                "trackingResponse": {
                     // ... details for TrackingNumber2 ...
                    "trackingNumber": "TrackingNumber2",
                    "items": 0,
                    "invoiceDivision": 0
                },
                "trackingNumber": "TrackingNumber2",
                "message": "SUCCESSFULLY RETRIEVE ORDER"
            }
            // ... more orders
        ]
    }
    ```*/
  
server.tool("listOrders",
  { orderStatusID: z.number().optional(), fromDate: z.string(), toDate: z.string() },
  async ({ orderStatusID = 0, fromDate, toDate }) => {
    const response = await fetch(`https://api.postex.pk/services/integration/api/order/v1/get-all-order?orderStatusId=${orderStatusID}&startDate=${fromDate}&endDate=${toDate}`, {
      headers: {
        'token': apiToken,
        'startDate': fromDate,
        'endDate': toDate,
        'orderStatusId': orderStatusID
      }
    });
    const data = await response.json();
    return { content: [{ type: "text", text: JSON.stringify(data) }] };
  }
);
  
// --- NEW TOOLS START HERE ---

/*
### 1. Operational Cities API

* **Purpose:** Get a list of cities where PostEx operates for pickup or delivery[cite: 19].
* **URL:** `https://api.postex.pk/services/integration/api/order/v2/get-operational-city`[cite: 19]
* **Method:** GET[cite: 20]
* **Request Parameters:**[cite: 20]
    * Header: `token` (Mandatory, String) - Merchant's unique token.
    * Query Param: `operationalCityType` (Optional, String) - Filter by 'Pickup', 'Delivery', or null.
*/
server.tool("getOperationalCities",
  { operationalCityType: z.string().optional() },
  async ({ operationalCityType }) => {
    let url = "https://api.postex.pk/services/integration/api/order/v2/get-operational-city";
    if (operationalCityType) {
      url += `?operationalCityType=${operationalCityType}`;
    }
    const response = await fetch(url, {
      headers: {
        'token': apiToken
      }
    });
    const data = await response.json();
    return { content: [{ type: "text", text: JSON.stringify(data) }] };
  }
);

/*
### 3. Create Pickup Address API

* **Purpose:** Create a new pickup address for the merchant[cite: 30].
* **URL:** `https://api.postex.pk/services/integration/api/order/v2/create-merchant-address`[cite: 30]
* **Method:** POST[cite: 31]
* **Request Parameters (JSON Body):**[cite: 31, 32]
*/
server.tool("createMerchantAddress",
  {
    address: z.string(),
    addressTypeId: z.number(), // 1 for Return, 2 for Pickup
    cityName: z.string(),
    contactPersonName: z.string(),
    phone1: z.string(),
    phone2: z.string(),
    phone3: z.string().optional(),
    wareHouseManagerName: z.string().optional()
  },
  async (params) => {
    const response = await fetch("https://api.postex.pk/services/integration/api/order/v2/create-merchant-address", {
      method: 'POST',
      headers: {
        'token': apiToken,
        'Content-Type': 'application/json'
      },
      body: JSON.stringify(params)
    });
    // API returns status 200/400, might not have JSON body on success
    if (response.ok) {
        return { content: [{ type: "text", text: `Address created successfully (Status: ${response.status})` }] };
    } else {
        const errorData = await response.text(); // Get text in case of non-JSON error
        return { content: [{ type: "text", text: `Error creating address: ${errorData} (Status: ${response.status})` }] };
    }
  }
);

/*
### 4. Order Types API

* **Purpose:** Get the types of orders supported[cite: 33].
* **URL:** `https://api.postex.pk/services/integration/api/order/v1/get-order-types`[cite: 33]
* **Method:** GET[cite: 33]
*/
server.tool("getOrderTypes",
  {},
  async () => {
    const response = await fetch("https://api.postex.pk/services/integration/api/order/v1/get-order-types", {
      headers: {
        'token': apiToken
      }
    });
    const data = await response.json();
    return { content: [{ type: "text", text: JSON.stringify(data) }] };
  }
);

/*
### 6. List Un-booked Orders API

* **Purpose:** Get a list of orders created but not yet booked for pickup[cite: 38].
* **URL:** `https://api.postex.pk/services/integration/api/order/v2/get-unbooked-orders`[cite: 38]
* **Method:** GET[cite: 38]
* **Request Parameters:**[cite: 38]
    * Header: `token` (Mandatory, String) - Merchant's unique token.
    * Query Param: `startDate` (Mandatory, String) - Format "yyyy-mm-dd".
    * Query Param: `endDate` (Mandatory, String) - Format "yyyy-mm-dd".
    * Query Param: `cityName` (Optional, String) - Filter by pickup city.
*/
server.tool("getUnbookedOrders",
  {
    startDate: z.string(), // Format "yyyy-mm-dd"
    endDate: z.string(), // Format "yyyy-mm-dd"
    cityName: z.string().optional()
  },
  async ({ startDate, endDate, cityName }) => {
    let url = `https://api.postex.pk/services/integration/api/order/v2/get-unbooked-orders?startDate=${startDate}&endDate=${endDate}`;
    if (cityName) {
      url += `&cityName=${cityName}`;
    }
    const response = await fetch(url, {
      headers: {
        'token': apiToken
      }
    });
    const data = await response.json();
    return { content: [{ type: "text", text: JSON.stringify(data) }] };
  }
);

/*
### 8. Order Tracking API

* **Purpose:** Track a single order using its tracking number[cite: 44].
* **URL:** `https://api.postex.pk/services/integration/api/order/v1/track-order/{trackingNumber}`[cite: 44]
* **Method:** GET[cite: 44]
*/
server.tool("trackOrder",
  { trackingNumber: z.string() },
  async ({ trackingNumber }) => {
    const response = await fetch(`https://api.postex.pk/services/integration/api/order/v1/track-order/${trackingNumber}`, {
      headers: {
        'token': apiToken
      }
    });
    const data = await response.json();
    return { content: [{ type: "text", text: JSON.stringify(data) }] };
  }
);

/*
### 9. Bulk Order Tracking API

* **Purpose:** Track multiple orders using a list of tracking numbers[cite: 49].
* **URL:** `https://api.postex.pk/services/integration/api/order/v1/track-bulk-order`[cite: 49]
* **Method:** GET (Doc says GET, but needs body, so using POST)[cite: 49]
*/
server.tool("trackBulkOrder",
  { trackingNumbers: z.array(z.string()) }, // Use trackingNumbers instead of trackingNumber based on example
  async ({ trackingNumbers }) => {
    const response = await fetch("https://api.postex.pk/services/integration/api/order/v1/track-bulk-order", {
      method: 'GET', // Using POST because GET typically doesn't have a body
      headers: {
        'token': apiToken,
        'Content-Type': 'application/json'
      },
      body: JSON.stringify({ trackingNumber: trackingNumbers }) // API expects "trackingNumber" key with array value
    });
    const data = await response.json();
    return { content: [{ type: "text", text: JSON.stringify(data) }] };
  }
);

/*
### 11. Save Shipper Advice API

* **Purpose:** Provide advice for an attempted parcel[cite: 57].
* **URL:** `https://api.postex.pk/service/integration/api/order/v2/save-shipper-advice`[cite: 57]
* **Method:** PUT[cite: 57]
*/
server.tool("saveShipperAdvice",
  {
    trackingNumber: z.string(),
    statusId: z.number(), // 1 for Return Requested, 2 for Retry Attempt
    remarks: z.string()
  },
  async (params) => {
    const response = await fetch("https://api.postex.pk/service/integration/api/order/v2/save-shipper-advice", {
      method: 'PUT',
      headers: {
        'token': apiToken,
        'Content-Type': 'application/json'
      },
      body: JSON.stringify(params)
    });
    // API returns status 200/400
    if (response.ok) {
        return { content: [{ type: "text", text: `Shipper advice saved successfully (Status: ${response.status})` }] };
    } else {
        const errorData = await response.text();
        return { content: [{ type: "text", text: `Error saving shipper advice: ${errorData} (Status: ${response.status})` }] };
    }
  }
);

/*
### 12. Get Shipper Advice API

* **Purpose:** Retrieve shipper advice history for a tracking number[cite: 59].
* **URL:** `https://api.postex.pk/service/integration/api/order/v1/get-shipper-advice/{trackingNumber}`[cite: 59]
* **Method:** GET[cite: 59]
*/
server.tool("getShipperAdvice",
  { trackingNumber: z.string() },
  async ({ trackingNumber }) => {
    const response = await fetch(`https://api.postex.pk/service/integration/api/order/v1/get-shipper-advice/${trackingNumber}`, {
      headers: {
        'token': apiToken
      }
    });
    const data = await response.json();
    return { content: [{ type: "text", text: JSON.stringify(data) }] };
  }
);

/*
### 13. Order Cancel API

* **Purpose:** Cancel an order[cite: 61].
* **URL:** `https://api.postex.pk/services/integration/api/order/v1/cancel-order`[cite: 61]
* **Method:** PUT[cite: 61]
*/
server.tool("cancelOrder",
  { trackingNumber: z.string() },
  async ({ trackingNumber }) => {
    const response = await fetch("https://api.postex.pk/services/integration/api/order/v1/cancel-order", {
      method: 'PUT',
      headers: {
        'token': apiToken,
        'Content-Type': 'application/json' // Assuming JSON body based on PUT method
      },
      body: JSON.stringify({ trackingNumber })
    });
     // API returns status 200/404
    if (response.ok) {
        return { content: [{ type: "text", text: `Order cancellation request successful for ${trackingNumber} (Status: ${response.status})` }] };
    } else {
        const errorData = await response.text();
        return { content: [{ type: "text", text: `Error cancelling order ${trackingNumber}: ${errorData} (Status: ${response.status})` }] };
    }
  }
);

/*
### 14. Payment Status API

* **Purpose:** Check the payment settlement status for an order[cite: 61].
* **URL:** `https://api.postex.pk/services/integration/api/order/v1/payment-status/{trackingNumber}`[cite: 61]
* **Method:** GET[cite: 61]
*/
server.tool("getPaymentStatus",
  { trackingNumber: z.string() },
  async ({ trackingNumber }) => {
    const response = await fetch(`https://api.postex.pk/services/integration/api/order/v1/payment-status/${trackingNumber}`, {
      headers: {
        'token': apiToken
      }
    });
    const data = await response.json();
    return { content: [{ type: "text", text: JSON.stringify(data) }] };
  }
);

/*
### 15. Order Status API

* **Purpose:** Get a list of all possible order statuses[cite: 67].
* **URL:** `https://api.postex.pk/services/integration/api/order/v1/get-order-status`[cite: 67]
* **Method:** GET[cite: 67]
*/
server.tool("getOrderStatus",
  {},
  async () => {
    const response = await fetch("https://api.postex.pk/services/integration/api/order/v1/get-order-status", {
      headers: {
        'token': apiToken
      }
    });
    const data = await response.json();
    return { content: [{ type: "text", text: JSON.stringify(data) }] };
  }
);



// --- Connect and Start Server ---
async function startServer() {
  const transport = new StdioServerTransport();
  console.error("MCP Server: Connecting transport...");
  try {
   
    await server.connect(transport);
    console.error("MCP Server: Ready and waiting for requests.");
  } catch (error) {
      console.error("MCP Server: Error during connection setup -", error);
      process.exit(1); // Exit if connection fails critically
  }
}

// Graceful shutdown handler
process.on('SIGINT', () => {
    console.error('MCP Server: Received SIGINT. Shutting down...');
    process.exit(0);
});
process.on('SIGTERM', () => {
    console.error('MCP Server: Received SIGTERM. Shutting down...');
    process.exit(0);
});

startServer().catch(error => {
  console.error("MCP Server: Failed to start -", error); // Catch errors during async start
  process.exit(1);
});