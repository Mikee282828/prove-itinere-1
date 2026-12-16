import { fetchConvoglioEliminabile, fetchConvoglioEsistente, fetchMateriale } from "@/app/lib/data";
import EliminaConvoglioForm from "@/app/ui/esercizio/elimina-convoglio";
import { notFound } from "next/navigation";

type PageProps = {
  params: Promise<{ id: string }>;
};

export default async function Page({ params }: PageProps) {
  const { id } = await params;

  const [treni, convoglio, materialeRotabile] = await Promise.all([
    fetchConvoglioEliminabile(id),
    fetchConvoglioEsistente(id),
    fetchMateriale(),
  ]);

  if (convoglio?.length === 0) {
    notFound();
  }

  return (
    <EliminaConvoglioForm
      treni={treni}
      id={id}
      materialeRotabile={materialeRotabile}
    />
  );
}
