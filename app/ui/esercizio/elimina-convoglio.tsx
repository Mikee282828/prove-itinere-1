"use client"

import { deleteConvoglio, DeleteConvoglioState, deleteConvoglioWithRep } from "@/app/lib/actions"
import { Button } from "../button"
import { Card, CardContent, CardDescription } from "../card"
import { MaterialeRotabile, Treno } from "@/app/lib/definitions"
import { estraiData } from "@/app/lib/utils"
import { useActionState, useEffect, useState } from "react"
import Link from "next/link"

export default function EliminaConvoglioForm({
  id,
  treni,
  materialeRotabile,
}: {
  id: string;
  treni: Treno[];
  materialeRotabile: MaterialeRotabile[] | null;
}) {
  const initialState: DeleteConvoglioState = { message: null, errors: {} };
  const deleteConId = deleteConvoglioWithRep.bind(null, id);
  const [state, formAction] = useActionState(deleteConId, initialState);

  const [selezionati, setSelezionati] = useState<string[]>([]);
  const [cliccato, setCliccato] = useState<boolean>(false);

  useEffect(() => {
    if (state.message) {
      setSelezionati([]);
    }
  }, [state]);

  const handleCheckboxChange = (matId: string, isChecked: boolean) => {
    if (isChecked) {
      setSelezionati((prev) => (prev.includes(matId) ? prev : [...prev, matId]));
    } else {
      setSelezionati((prev) => prev.filter((item) => item !== matId));
    }
  };

  const handleCliccato = () => {
    if (selezionati.length < 1 && !cliccato) {
      setCliccato(true);
    }
  };

  if (treni?.length > 0) {
    return (
      <form className="p-8 h-full space-y-6" action={formAction}>
        <div className="flex justify-between items-center">
          <h2 className="text-lg font-bold">
            Riassocia un nuovo convoglio all&apos;ID {id}
          </h2>
          <Button type="button">
            <Link href="/esercizio">Torna indietro</Link>
          </Button>
        </div>

        <div className="rounded-md border border-amber-300 bg-amber-50 p-4 text-sm text-amber-900 space-y-2">
          <p className="font-semibold">
            Il convoglio {id} non può essere eliminato perché è utilizzato dai seguenti treni:
          </p>
          <ul className="list-disc pl-5">
            {treni.map((treno) => (
              <li key={`${treno.codice}-${estraiData(treno.data)}`}>
                Treno {treno.codice} &mdash; {estraiData(treno.data)}
              </li>
            ))}
          </ul>
          <p>
            L&apos;ID <strong>{id}</strong> resterà legato ai treni sopra indicati.
            Seleziona i nuovi materiali rotabili esclusivi da associare a questo convoglio:
          </p>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          {materialeRotabile?.map((materiale) => (
            <Card
              key={materiale.id}
              className="w-full hover:shadow-lg transition-shadow"
            >
              <CardContent>
                Seleziona{" "}
                <input
                  type="checkbox"
                  name="materiale"
                  id={materiale.id}
                  value={materiale.id}
                  checked={selezionati.includes(materiale.id)}
                  className="cursor-pointer"
                  onChange={(e) => {
                    handleCheckboxChange(materiale.id, e.target.checked);
                  }}
                />
              </CardContent>
              <CardContent className="p-4">
                <p className="text-xs text-muted-foreground mb-1">
                  Serie {materiale.modello}
                </p>
                <h3 className="font-semibold">{materiale.id}</h3>
                <p className="text-xs text-muted-foreground mb-1">
                  Tipologia {materiale.tipologia}
                </p>
              </CardContent>
              <CardDescription className="p-4">
                <p className="text-xs text-muted-foreground mb-1">
                  {materiale.descrizione}
                </p>
              </CardDescription>
            </Card>
          ))}
        </div>

        <div className="flex items-center justify-between">
          <div>Sono selezionati {selezionati.length} elementi</div>
          <Button
            type="submit"
            className="bg-amber-600 hover:bg-amber-700"
            onClick={(e) => {
              if (selezionati.length < 1) {
                e.preventDefault();
                handleCliccato();
              }
            }}
          >
            Sostituisci composizione convoglio {id}
          </Button>
        </div>

        {selezionati.length === 0 && cliccato && (
          <div className="text-red-500 text-sm">
            Devi selezionare almeno 1 materiale!
          </div>
        )}

        {state.errors?.materiale &&
          state.errors.materiale.map((error: string) => (
            <p className="text-sm text-red-500" key={error}>
              {error}
            </p>
          ))}

        {state.message && (
          <div className="text-red-500 text-sm">{state.message}</div>
        )}
      </form>
    )
  } else {
    return (
      <div className="p-8 space-y-4">
        <p>
          Il convoglio <strong>{id}</strong> non è utilizzato da alcun treno e può essere eliminato definitivamente.
        </p>
        <div className="flex gap-3">
          <Button
            type="button"
            onClick={() => {
              deleteConvoglio(id);
            }}
            className="bg-red-500 hover:bg-red-600"
          >
            Clicca per eliminare il convoglio {id}
          </Button>
          <Button type="button">
            <Link href="/esercizio">Annulla</Link>
          </Button>
        </div>
      </div>
    )
  }
}