import { useState } from 'react';
import NewDemoForm from '@/components/demo/NewDemoForm';
import DemoStatus from '@/components/demo/DemoStatus';

export default function NewDemo() {
  const [nomEnCours, setNomEnCours] = useState<string | null>(null);

  return (
    <div>
      <h1 className="mb-6 text-2xl font-bold text-foreground">Nouvelle démo</h1>

      {nomEnCours ? (
        <DemoStatus nom={nomEnCours} onNouvelleDemo={() => setNomEnCours(null)} />
      ) : (
        <NewDemoForm onLancee={setNomEnCours} />
      )}
    </div>
  );
}
