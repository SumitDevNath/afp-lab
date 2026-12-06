<!-- prettier-ignore-start -->
# AFP Laboratory Module

Frontend application for the Acute Flaccid Paralysis (AFP)
Laboratory Module of the National Disease Surveillance System
(NDSS).

## Technology Stack

- React
- TypeScript
- Vite
- Material UI
- Material UI Icons
- Emotion
- MUI X Date Pickers
- Day.js
- React Context API
- npm

## Development Environment

- Windows 11
- VS Code
- Git Bash
- Node.js
- npm

## Expected initial JSON in following way:

{
    "specimens": {
        "specimen1": {
            "dateReceived": "",
            "cold": null,
            "moist": null,
            "sufficientQuantity": null,
            "leakage": null,
            "result": ""
        },
        "specimen2": {
            "dateReceived": "",
            "cold": null,
            "moist": null,
            "sufficientQuantity": null,
            "leakage": null,
            "result": ""
        }
    },
    "receivedBy": {
    "name": "",
    "designation": "",
    "signature": "",
    "date": ""
    }
}

## generic update methods ensure that each field receives the correct value type in following way:

updateSpecimenField("specimen1", "cold", "yes");

updateSpecimenField("specimen2", "leakage", "no");

updateSpecimenField("specimen1", "dateReceived", "04-12-2026");

updateReceivingPersonnelField("name", "Demo Officer");

## Invalid values will produce TypeScript errors in following way:
// Invalid: boolean instead of YesNo
updateSpecimenField("specimen1", "cold", true);

// Invalid: unknown specimen key
updateSpecimenField("specimen3", "cold", "yes");

// Invalid: number instead of string
updateReceivingPersonnelField("name", 123);

<!-- prettier-ignore-end -->
