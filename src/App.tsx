import AFPLabDemoPage from "./pages/AFPLabDemoPage";

import { AFPLabFormProvider } from "./components/afp-lab/context/AFPLabFormProvider";

import { MOCK_AFP_LAB_CASE_DATA } from "./components/afp-lab/mocks/mockCaseData";

export default function App() {
  const inheritedData = MOCK_AFP_LAB_CASE_DATA;

  const formKey = JSON.stringify([
    inheritedData.caseIdentification.caseId,
    inheritedData.specimens.specimen1.specimenId,
    inheritedData.specimens.specimen2.specimenId,
  ]);

  return (
    <AFPLabFormProvider
      key={formKey}
      inheritedData={inheritedData}
      readOnly={false}
    >
      <AFPLabDemoPage />
    </AFPLabFormProvider>
  );
}
