# 📬 Payment Link Webhook Response

To ensure the **integrity and authenticity** of a webhook, use **signature verification**.

---

## ✅ Steps for Signature Verification

1. **Extract Signature**  
   Extract the `signature_hash` from the webhook response.

2. **Extract Data**  
   Extract the relevant data fields from the webhook:
   - `amount`
   - `currency`
   - `link_ref`
   - `merchant_order_ref`
   - `country_code`
   - `status`

3. **Recreate Message**  
   Concatenate the above fields using `URLSearchParams` to generate a message string.

4. **Compute Signature**  
   Use **HMAC SHA-256** with your `secretKey` to hash the message.

5. **Compare Signatures**  
   Compare the `signature_hash` from webhook with the computed hash.  
   ✅ If they match → the webhook is valid  
   ❌ If not → it may have been tampered with.

6. **Compare Amount and Currency**  
   Cross-check the received `amount` and `currency` with your database using `merchant_order_ref`.

7. **Verification Result**  
   - If all validations succeed → Accept the webhook  
   - If any check fails → Reject the webhook

---

## 💡 Example Code (Node.js)

```js
const crypto = require('crypto');
const { URLSearchParams } = require('url');

function VerifySignature(plWebhookResponseObj, secretKey) {
    const params = new URLSearchParams();
    params.append('currency', plWebhookResponseObj.currency);
    params.append('amount', plWebhookResponseObj.amount);
    params.append('link_ref', plWebhookResponseObj.link_ref);
    params.append('merchant_order_ref', plWebhookResponseObj.merchant_order_ref);
    params.append('country_code', plWebhookResponseObj.country_code);
    params.append('status', plWebhookResponseObj.status);

    params.sort();
    const message = params.toString();

    const hash_value = crypto
      .createHmac('sha256', secretKey)
      .update(message)
      .digest('base64');

    if (hash_value !== plWebhookResponseObj.signature_hash) {
        console.log("❌ Hash verification failed, not from valid source");
        return false;
    } else {
        console.log("✅ Hash verification succeeded");
        return true;
    }
}
```

### 🧪 Main Function Example

```js
function main() {
    const secretKey = 'PORTONE_SECRET';

    const plWebhookResponseObj = {
        amount: 100.25,
        link_ref: 'link_ref',
        country_code: 'country_code',
        currency: 'currency',
        merchant_order_ref: 'merchant_order_ref',
        status: 'status',
        signature_hash: 'signature_hash'
    };

    const isValid = VerifySignature(plWebhookResponseObj, secretKey);
}
```

---

## 🔧 Webhook Parameter List

| Parameter            | Type     | Description                                  |
|----------------------|----------|----------------------------------------------|
| `amount`             | float64  | The amount of the transaction                |
| `country_code`       | string   | The country code of the transaction          |
| `currency`           | string   | The currency of the transaction              |
| `link_ref`           | string   | The payment link reference (PortOne)         |
| `merchant_order_ref` | string   | Merchant’s order reference                   |
| `status`             | string   | Current status of the payment link           |
| `signature_hash`     | string   | HMAC SHA-256 hash of the above parameters    |

---

## 📚 Related Docs

- [Webhook Configuration](https://docs.portone.cloud/docs/webhook-configuration)
- [Payment Webhook Response](https://docs.portone.cloud/docs/payment-webhook-response)
- [Payment Link Webhook Parameters](https://docs.portone.cloud/docs/payment-link-webhook)

© 2024 PortOne SG Pte. Ltd.
