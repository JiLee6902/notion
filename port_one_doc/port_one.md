
# 📘 PortOne API Documentation

---

## 1. 🔐 Create JWT Token

**Endpoint:**  
`POST https://api.portone.cloud/api/merchant/auth-token`

### 📥 Body Parameters
| Name            | Type   | Required | Description                        |
|-----------------|--------|----------|------------------------------------|
| portone_key     | string | Yes      | The merchant's PortOne API key     |
| portone_secret  | string | Yes      | The merchant's PortOne secret key  |

```json
{
  "portone_key": "sjcrvcbVYkFobHlx",
  "portone_secret": "6cd264c70ec38d41"
}
```

### 🧾 Headers
| Key           | Value              |
|---------------|--------------------|
| Content-Type  | application/json   |

### ✅ Response
- `200 OK`: Returns JWT token
- `400 Bad Request`: Invalid or missing key

### 📎 CURL Example
```bash
curl --request POST \
  --url https://api.portone.cloud/api/merchant/auth-token \
  --header 'Content-Type: application/json' \
  --data '{
    "portone_key": "sjcrvcbVYkFobHlx",
    "portone_secret": "6cd264c70ec38d41"
  }'
```

---

## 2. 🔏 Generate Signature Hash

**Endpoint:**  
`POST https://api.portone.cloud/api/merchant/generate-signature`

### 📥 Body Parameters
| Name              | Type    | Required | Description                                     |
|-------------------|---------|----------|-------------------------------------------------|
| portone_key       | string  | Yes      | PortOne API key                                 |
| currency          | string  | Yes      | Currency code (e.g. `THB`, `VND`)               |
| amount            | number  | Yes      | Transaction amount                              |
| merchant_order_id | string  | Yes      | Unique merchant order ID                        |
| success_url       | string  | Yes      | Redirect URL on success                         |
| failure_url       | string  | Yes      | Redirect URL on failure                         |

```json
{
  "portone_key": "sjcrvcbVYkFobHlx",
  "currency": "THB",
  "amount": 111.12,
  "merchant_order_id": "e203767a-ae29-42",
  "success_url": "https://yourwebsite.com/success",
  "failure_url": "https://yourwebsite.com/failure"
}
```

### 🧾 Headers
| Key                     | Value                         |
|--------------------------|-------------------------------|
| Authorization            | Bearer `<JWT_TOKEN>`         |
| Content-Type             | application/json              |
| X-Portone-Client-Key     | sjcrvcbVYkFobHlx              |

### ✅ Response
- `200 OK`: Signature generated
- `400 Bad Request`: Invalid or missing data
- `401 Unauthorized`: Invalid or missing JWT

### 📎 CURL Example
```bash
curl --request POST \
  --url https://api.portone.cloud/api/merchant/generate-signature \
  --header 'Authorization: Bearer <JWT_TOKEN>' \
  --header 'Content-Type: application/json' \
  --header 'X-Portone-Client-Key: sjcrvcbVYkFobHlx' \
  --data '{
    "portone_key": "sjcrvcbVYkFobHlx",
    "currency": "THB",
    "amount": 111.12,
    "merchant_order_id": "e203767a-ae29-42",
    "success_url": "https://yourwebsite.com/success",
    "failure_url": "https://yourwebsite.com/failure"
  }'
```

---

## 3. 💳 Create Payment Link

**Endpoint:**  
`POST https://api.portone.cloud/api/paymentLink`

### 📥 Body Parameters (Main Fields)
| Name              | Type              | Required | Description                                               |
|-------------------|-------------------|----------|-----------------------------------------------------------|
| portone_key       | string            | Yes      | Unique PortOne merchant key                              |
| merchant_details  | object            | Yes      | Merchant metadata object                                  |
| signature_hash    | string            | Yes      | Generated from signature API                              |
| environment       | string            | Yes      | `live` or `sandbox`                                       |
| amount            | double            | Yes      | Transaction amount                                        |
| currency          | string            | Yes      | Currency code (e.g., VND)                                 |
| country_code      | string            | Yes      | Country code (e.g., VN)                                   |
| description       | string            | No       | Description of the transaction                            |
| billing_details   | object            | No       | JSON object for billing details                           |
| shipping_details  | object            | No       | JSON object for shipping details                          |
| order_details     | array of objects  | No       | Array of items in the order                               |
| success_url       | string            | Yes      | Redirect on success                                       |
| failure_url       | string            | Yes      | Redirect on failure                                       |
| pending_url       | string            | No       | Redirect on pending status                                |
| expiry_date       | string            | No       | Expiration timestamp (UTC format)                         |
| source            | string            | Yes      | `default`, `api`, or `checkout`                           |
| show_shipping_details | boolean       | No       | Whether to show shipping details                          |
| is_checkout_embed | boolean           | No       | Enable checkout embedding                                 |
| notify_by_email   | boolean           | No       | Send notification via email                               |
| notify_by_phone   | boolean           | No       | Send notification via phone                               |
| notes             | array of objects  | No       | Additional fields                                         |
| custom_txn_webhook_urls | array       | No       | Webhook URLs                                              |
| user_configured_field1~5 | string     | No       | Custom user-defined fields                                |
| use_merchant_configured_dcc_rate | boolean | No    | Use merchant-defined DCC rate                             |
| merchant_dcc_rate | object            | No       | DCC Rate object                                           |

```json
{
  "portone_key": "pbmYjsswixLjpqmj",
  "merchant_details": {
    "merchant_order_id": "unique-merchant-id"
  },
  "signature_hash": "<generated_signature>",
  "environment": "live",
  "amount": 140000,
  "currency": "VND",
  "country_code": "VN",
  "description": "PortOne team test",
  "success_url": "https://checkout.po/success",
  "failure_url": "https://checkout.po/failure",
  "pending_url": "https://checkout.po/pending",
  "source": "api"
}
```

### 🧾 Headers
| Key                         | Value                             |
|------------------------------|-----------------------------------|
| Authorization                | Bearer `<JWT_TOKEN>`              |
| Content-Type                 | application/json                  |
| X-Portone-Client-Key         | pbmYjsswixLjpqmj                  |
| X-Portone-SubMerchant-Key    | gvFFggsdgGfrshuh (optional)       |

### ✅ Response
- `200 OK`: Returns `payment_link_url` and `reference`
- `401 Unauthorized`: JWT missing or invalid

### 📎 CURL Example
```bash
curl --request POST \
  --url https://api.portone.cloud/api/paymentLink \
  --header 'Authorization: Bearer <JWT_TOKEN>' \
  --header 'Content-Type: application/json' \
  --header 'X-Portone-Client-Key: pbmYjsswixLjpqmj' \
  --header 'X-Portone-SubMerchant-Key: gvFFggsdgGfrshuh' \
  --data '{
    "portone_key": "pbmYjsswixLjpqmj",
    "merchant_details": {
      "merchant_order_id": "unique-merchant-id"
    },
    "signature_hash": "<generated_signature>",
    "environment": "live",
    "amount": 140000,
    "currency": "VND",
    "country_code": "VN",
    "description": "PortOne team test",
    "success_url": "https://checkout.po/success",
    "failure_url": "https://checkout.po/failure",
    "pending_url": "https://checkout.po/pending",
    "source": "api"
  }'
```

---

## 🔗 References
- [JWT Authentication Guide](https://docs.portone.cloud/docs/jwt-authentication)
- [Create JWT Token API](https://docs.portone.cloud/reference/post_api-merchant-auth-token)
- [Generate Signature Hash API](https://docs.portone.cloud/reference/post_api-merchant-generate-signature)
- [Create Payment Link API](https://docs.portone.cloud/reference/post_api-paymentlink)

## 4. 📩 Payment Link Webhook

The **Payment Link Webhook** is triggered when the status of a payment link changes.

### 📘 Webhook Payload Example

```json
{
  "link_ref": "2mbaHZ6VVokmHJNtKafVCyIZIxv",
  "link": "https://checkout.portone.cloud?ref=2mbaHZ6VVokmHJNtKafVCyIZIxv",
  "currency": "JPY",
  "amount": 500,
  "countryCode": "JP",
  "chaipaykey": "qcFJvupbcbdcyNFg",
  "status": "Success",
  "success_url": "https://checkout.portone.cloud/success.html",
  "cancel_url": "https://checkout.portone.cloud/failure.html",
  "merchant_order_ref": "1779AA6E40071177",
  "is_billing_shipping_same": false,
  "merchant_name": "ShopCity",
  "merchant_logo": "",
  "merchant_back_url": "https://admin.portone.cloud",
  "merchant_shipping_charges": 0,
  "merchant_promo_code": "NA",
  "merchant_promo_discount": 0,
  "user_agent": "Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7)",
  "ip_address": "103.23.238.249",
  "expiry_hours": 48,
  "created_at": "2024-09-26T10:47:22.372093Z",
  "source": "default",
  "description": "Payment for Order: 1779AA6E40071177",
  "mobile_redirect_url": "",
  "show_shipping_details": false,
  "show_back_button": true,
  "is_checkout_embed": false,
  "notify_by_email": true,
  "notify_by_phone": true,
  "show_items": true,
  "merchant_key": "qcFJvupbcbdcyNFg",
  "merchant_email_address": "nitesh@portone.io",
  "customer_name": "Nitesh",
  "customer_email_address": "nitesh@portone.io",
  "customer_phone_number": "+819870987690",
  "payment_page_ref": "",
  "unit_amount": 0,
  "stock_quantity": 0,
  "signature_hash": "OEsM7zzpWbZRN/IHJLyqSnZqrF09DrMAv/I9dn1aZHM=",
  "show_saved_cards": true,
  "portone_key": "qcFJvupbcbdcyNFg",
  "user_configured_field1": "",
  "user_configured_field2": "",
  "user_configured_field3": "",
  "user_configured_field4": "",
  "user_configured_field5": ""
}
```

### 📌 Key Fields

| Field                    | Type      | Description                                                                 |
|--------------------------|-----------|-----------------------------------------------------------------------------|
| link_ref                 | string    | Unique reference of the payment link provided by PortOne                   |
| link                     | string    | URL to the payment link                                                    |
| currency                 | string    | Currency of the transaction (e.g., JPY)                                    |
| amount                   | float64   | Amount of the transaction                                                  |
| countryCode              | string    | Country code of the transaction                                            |
| chaipaykey               | string    | Merchant's PortOne key                                                     |
| status                   | string    | Status of the payment link (e.g., `Success`, `Failure`)                    |
| success_url              | string    | URL to redirect on payment success                                         |
| cancel_url               | string    | URL to redirect on payment failure                                         |
| merchant_order_ref       | string    | Merchant's order reference                                                 |
| is_billing_shipping_same| boolean   | Whether billing and shipping addresses are the same                        |
| merchant_name            | string    | Name of the merchant                                                       |
| merchant_logo            | string    | URL to merchant's logo                                                     |
| merchant_back_url        | string    | Back URL provided by the merchant                                          |
| merchant_shipping_charges| float64  | Shipping charge amount                                                     |
| merchant_promo_code      | string    | Promo code used                                                            |
| merchant_promo_discount  | float64   | Discount amount                                                            |
| user_agent               | string    | User-Agent of device accessing payment                                     |
| ip_address               | string    | IP Address used to create payment link                                     |
| expiry_hours             | int       | Hours before payment link expires                                          |
| created_at               | string    | Timestamp of creation                                                      |
| source                   | string    | Source of creation (`default`, `api`, etc.)                                |
| description              | string    | Description of the payment link                                            |
| mobile_redirect_url      | string    | Redirect URL for mobile users                                              |
| show_shipping_details    | boolean   | Show shipping details in UI                                                |
| show_back_button         | boolean   | Show back button on UI                                                     |
| is_checkout_embed        | boolean   | Indicates if the checkout is embedded                                      |
| notify_by_email          | boolean   | Email notification enabled                                                 |
| notify_by_phone          | boolean   | SMS notification enabled                                                   |
| show_items               | boolean   | Show order items on checkout page                                          |
| merchant_key             | string    | Merchant's PortOne key                                                     |
| merchant_email_address   | string    | Merchant email                                                             |
| customer_name            | string    | Customer name                                                              |
| customer_email_address   | string    | Customer email                                                             |
| customer_phone_number    | string    | Customer phone                                                             |
| payment_page_ref         | string    | Page reference (optional)                                                  |
| unit_amount              | float64   | Unit amount for each item                                                  |
| stock_quantity           | int       | Quantity of stock                                                          |
| signature_hash           | string    | Signature to verify webhook integrity                                     |
| show_saved_cards         | boolean   | Show previously saved cards                                                |
| portone_key              | string    | Merchant’s API Key                                                         |
| user_configured_fieldX   | string    | User-defined fields from 1 to 5                                            |

---

📖 **Verify signature_hash**  
Use the signature generation logic mentioned in [Hash Generation Reference](https://docs.portone.cloud/reference/post_api-merchant-generate-signature) and compare with `signature_hash` received in the webhook.

🌐 **Testing Tools**  
Use [webhook.site](https://webhook.site/) to test webhook events during development.

🔗 [Full Documentation](https://docs.portone.cloud/docs/payment-link-webhook-response)
