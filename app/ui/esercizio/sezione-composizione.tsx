import { Pen, TrainIcon, Trash } from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle } from "../card";
import { ConvoglioRaggruppato } from "@/app/lib/data";
import { Button } from "../button";
import Link from "next/link";
import { deleteConvoglio } from "@/app/lib/actions";
import { cn } from "@/app/lib/utils";
import { useState } from "react";

export default function SezioneComposizione({ active, composizioni }: { active: boolean, composizioni: ConvoglioRaggruppato[] }) {

  const [deleteClick, setDeleteClick] = useState("");

  function handleDelete(convoglio: string) {
    if (deleteClick === "")
      setDeleteClick(convoglio);
    else
      setDeleteClick("");
  }

  if (active) {
    return (
      <div className="relative">
        <div className="p-8">
          <div className="flex items-center justify-between mb-6">
            <h2 className="text-xl font-bold">Composizioni Treni</h2>
            <Button>
              <Link href="/esercizio/crea-convoglio">Crea convoglio</Link>
            </Button>
          </div>
          <div className="grid gap-6">
            {composizioni.map((element, index) => (
              <Card key={index}>
                <CardHeader className="pb-3">
                  <div className="flex items-center justify-between">
                    <CardTitle className="text-lg flex items-center gap-2">
                      <TrainIcon className="h-5 w-5 text-primary" />
                      Convoglio: {element.convoglio}
                      {/* Link modifica e cancellazione non funzionanti */}
                      <Button className="bg-red-100 hover:bg-red-200" onClick={(e) => {
                        handleDelete(element.convoglio)
                      }}>
                        <Trash />
                      </Button>
                      <Button className="bg-blue-100 hover:bg-blue-200">
                        <Link href={`/esercizio/convoglio/${element.convoglio}/edit`}><Pen /></Link>
                      </Button>
                    </CardTitle>
                  </div>
                </CardHeader>
                <CardContent>
                  <div className="flex items-center gap-2 overflow-x-auto pb-2">
                    {element.materiali.map((materiale, index) => {
                      return (
                        <div
                          key={`${materiale}-${index}`}
                          className="shrink-0 px-4 py-3 rounded-lg border-2 bg-amber-50"
                        >
                          <p className="font-medium text-sm">
                            {materiale}
                          </p>
                        </div>
                      );
                    })}
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        </div>
        <div className={cn(`z-50 w-full h-full bg-black/50 top-0`,
          deleteClick ? "fixed" : "hidden"
        )}>
          <div className="flex justify-center items-center h-full">
            <div className="bg-white rounded-xl p-8">
              Vuoi eliminare il convoglio?
              <Button className="bg-red-100 hover:bg-red-200 inline-block mx-1" onClick={(e) => {
                handleDelete(deleteClick)
                deleteConvoglio(deleteClick)
              }}>
                Prosegui
              </Button>
              <Button className="bg-blue-100 hover:bg-blue-200 inline-block " onClick={(e) => {
                handleDelete(deleteClick)
              }}>
                Torna indietro
              </Button>
            </div>
          </div>
        </div>
      </div>
    );
  }
}
