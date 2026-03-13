/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { Calculator } from './components/Calculator';

export default function App() {
  return (
    <div className="min-h-screen bg-neutral-950 text-neutral-100 selection:bg-calc-accent/30">
      <Calculator />
    </div>
  );
}
