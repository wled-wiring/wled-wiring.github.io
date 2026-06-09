import { Button, Space, Tooltip, Typography, message, Divider } from 'antd';
import { BranchesOutlined, EditOutlined, CopyOutlined } from '@ant-design/icons';
import { useEdges, useNodes, useReactFlow, type Edge, type Node } from '@xyflow/react';
import { useTranslation } from 'react-i18next';

import type { ComponentDataType, EdgeDataType } from '../types';
import { useZustandStore } from '../utils/pathfinder_functions';
import { rerouteAllWiresWithPathfinder } from '../utils/rotateWireRouting';
import { useUndoRedo } from '../utils/undoRedo';
import { getAllComponentDefinitions } from '../components/catalog/componentRegistry';
import { saveLocalPackage } from '../components/catalog/localComponentStorage';

export const ToolsPage = () => {
  const {t} = useTranslation(['main']);
  const reactFlow = useReactFlow();
  const {takeSnapshot} = useUndoRedo();
  const [messageApi, messageContextHolder] = message.useMessage();
  const pathFindingEnabled = useZustandStore((state) => state.pathFindingEnabled);
  const edges = useEdges();
  const allNodes = useNodes();
  const wireCount = edges.filter((edge) => edge.type === 'editable-wire-type').length;
  const disabled = !pathFindingEnabled || wireCount === 0;
  const disabledTooltip = !pathFindingEnabled
    ? t('sidebar.tools.rerouteAllDisabledPF')
    : t('sidebar.tools.rerouteAllDisabledEmpty');

  const selectedNode = allNodes.filter((n) => n.selected);
  const hasSingleSelectedNode = selectedNode.length === 1;
  const selectedCompData = hasSingleSelectedNode
    ? (selectedNode[0].data as ComponentDataType)
    : null;
  const selectedCompDef = selectedCompData
    ? getAllComponentDefinitions().find((def) => def.componentId === selectedCompData.technicalID)
    : null;
  const isSelectedLocal = selectedCompDef?.source.type === 'local';

  const rerouteAllWires = () => {
    if(disabled) return;

    takeSnapshot('reroute all wires');
    reactFlow.setEdges((edges) => rerouteAllWiresWithPathfinder(
      reactFlow.getNodes() as Node<ComponentDataType>[],
      edges as Edge<EdgeDataType>[],
    ));
    messageApi.open({
      type: 'success',
      content: t('sidebar.tools.rerouteAllSuccess'),
      duration: 5,
    });
  };

  const handleEditSelectedComponent = () => {
    if (!selectedCompDef) return;
    const pkgId = selectedCompDef.source.type === 'local' && 'packageId' in selectedCompDef.source
      ? selectedCompDef.source.packageId
      : selectedCompDef.componentId;
    window.open(`./?componentEditor=1&localPackageId=${encodeURIComponent(pkgId ?? selectedCompDef.componentId)}`, '_blank');
  };

  const handleCopyAsLocal = () => {
    if (!selectedCompDef) return;
    const newPkg = structuredClone(selectedCompDef.package);
    (newPkg.source as {type: 'local'; packageId?: string}) = {type: 'local', packageId: crypto.randomUUID()};
    const id = saveLocalPackage(newPkg);
    if (id) {
      messageApi.success(t('sidebar.tools.copiedAsLocal'));
    } else {
      messageApi.error(t('sidebar.tools.copyAsLocalFailed'));
    }
  };

  return (
    <>
      {messageContextHolder}
      <Space direction="vertical" style={{width: '100%'}}>
        <Tooltip title={disabled ? disabledTooltip : t('sidebar.tools.rerouteAllTooltip')}>
          <Button
            icon={<BranchesOutlined />}
            onClick={rerouteAllWires}
            disabled={disabled}
            block
          >
            {t('sidebar.tools.rerouteAllButton')}
          </Button>
        </Tooltip>
        <Typography.Text type="secondary">
          {t('sidebar.tools.rerouteAllDescription')}
        </Typography.Text>

        {hasSingleSelectedNode && selectedCompDef && (
          <>
            <Divider />
            <Typography.Text strong style={{ fontSize: 13 }}>
              {t('sidebar.tools.selectedComponent')}
            </Typography.Text>
            <Typography.Text>{selectedCompDef.componentId}</Typography.Text>
            <Space>
              {isSelectedLocal ? (
                <Button icon={<EditOutlined />} onClick={handleEditSelectedComponent} block>
                  {t('sidebar.tools.editLocalComponent')}
                </Button>
              ) : (
                <Button icon={<CopyOutlined />} onClick={handleCopyAsLocal} block>
                  {t('sidebar.tools.copyAsLocalComponent')}
                </Button>
              )}
            </Space>
          </>
        )}
      </Space>
    </>
  );
};
