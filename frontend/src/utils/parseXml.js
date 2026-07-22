/**
 * Step types for parsed bolt actions
 */
export const StepType = {
  CreateFile: 0,
  CreateFolder: 1,
  EditFile: 2,
  DeleteFile: 3,
  RunScript: 4,
};

/**
 * Parse boltArtifact XML from the AI response into an array of step objects.
 *
 * Input example:
 *   <boltArtifact id="project-import" title="Project Files">
 *     <boltAction type="file" filePath="src/App.jsx">
 *       import React from 'react'; ...
 *     </boltAction>
 *     <boltAction type="shell">
 *       npm install
 *     </boltAction>
 *   </boltArtifact>
 *
 * Output: array of { id, title, description, type, status, code?, path? }
 */
export function parseXml(response) {
  const xmlMatch = response.match(/<boltArtifact[^>]*>([\s\S]*?)<\/boltArtifact>/);

  if (!xmlMatch) {
    return [];
  }

  const xmlContent = xmlMatch[1];
  const steps = [];
  let stepId = 1;

  // Extract artifact title
  const titleMatch = response.match(/title="([^"]*)"/);
  const artifactTitle = titleMatch ? titleMatch[1] : 'Project Files';

  // Add initial artifact step
  steps.push({
    id: stepId++,
    title: artifactTitle,
    description: '',
    type: StepType.CreateFolder,
    status: 'pending',
  });

  // Find all boltAction elements
  const actionRegex = /<boltAction\s+type="([^"]*)"(?:\s+filePath="([^"]*)")?>([\s\S]*?)<\/boltAction>/g;

  let match;
  while ((match = actionRegex.exec(xmlContent)) !== null) {
    const [, type, filePath, content] = match;

    if (type === 'file') {
      steps.push({
        id: stepId++,
        title: `Create ${filePath || 'file'}`,
        description: '',
        type: StepType.CreateFile,
        status: 'pending',
        code: content.trim(),
        path: filePath,
      });
    } else if (type === 'shell') {
      steps.push({
        id: stepId++,
        title: `Run command`,
        description: content.trim(),
        type: StepType.RunScript,
        status: 'pending',
        code: content.trim(),
      });
    }
  }

  return steps;
}
