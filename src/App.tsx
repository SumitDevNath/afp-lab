import AFPLabDemoPage from "./pages/AFPLabDemoPage";
import { AFPLabFormProvider } from "./components/afp-lab/context/AFPLabFormProvider";

export default function App() {
  return (
    <AFPLabFormProvider>
      <AFPLabDemoPage />
    </AFPLabFormProvider>
  );
}
