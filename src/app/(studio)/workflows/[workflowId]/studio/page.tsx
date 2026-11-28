import { WorkflowStudioWorkspace } from "@/features/workflow-studio/components/workflow-studio-workspace";

export default async function WorkflowStudioPage({
  params,
}: {
  params: Promise<{ workflowId: string }>;
}) {
  const { workflowId } = await params;
  return <WorkflowStudioWorkspace workflowId={workflowId} />;
}
