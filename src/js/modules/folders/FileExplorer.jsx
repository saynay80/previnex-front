import { useState } from 'react';
import Section from '@/components/security/Section';
import Folders from './Folders';
import FolderDocuments from './FolderDocuments';

function FileExplorer({ organizationId }) {
  const [selectedFolder, setSelectedFolder] = useState(null);
  const [orgId, setOrgId] = useState(() => organizationId ?? window.globalUser?.organization_id);

  function formatDate(dateStr) {
    if (!dateStr) return '';
    const d = new Date(dateStr);
    if (Number.isNaN(d.getTime())) return '';
    return new Intl.DateTimeFormat('es-MX', {
      year: 'numeric',
      month: 'short',
      day: '2-digit',
      hour: '2-digit',
      minute: '2-digit',
      hour12: true,
    }).format(d);
  }

  return (
    // <Section sectionName="file_explorer_main">
    //   {() => (
    //     <div className="mt-5">
    //       {!selectedFolder && <Folders onOpenFolder={(folder) => setSelectedFolder(folder)} formatDate={formatDate} />}

    //       {selectedFolder && (
    //         <FolderDocuments
    //           folderId={selectedFolder.id}
    //           folderName={selectedFolder.name}
    //           formatDate={formatDate}
    //           onBack={() => setSelectedFolder(null)}
    //         />
    //       )}
    //     </div>
    //   )}
    // </Section>
    <>
      {!selectedFolder && (
        <Folders organizationId={orgId} onOpenFolder={(folder) => setSelectedFolder(folder)} formatDate={formatDate} />
      )}

      {selectedFolder && (
        <FolderDocuments
          organizationId={orgId}
          folderId={selectedFolder.id}
          folderName={selectedFolder.name}
          formatDate={formatDate}
          onBack={() => setSelectedFolder(null)}
        />
      )}
    </>
  );
}

export default FileExplorer;
