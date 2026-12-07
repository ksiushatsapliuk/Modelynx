import { DestructionProperties } from './DestructionProperties';
import { fragmentOperators } from '../../../shared/umlElements.js';

export const UmlNodeProperties = ({
  node,
  change,
  group,
  connections = [],
  nodes = [],
  diagramType,
}) => (
  <>
    {node.type === 'destruction' && diagramType === 'SEQUENCE' && (
      <DestructionProperties
        key={`${node.id}:${node.participantId || ''}:${node.destructionStep ?? ''}`}
        node={node}
        nodes={nodes}
        connections={connections}
        change={change}
      />
    )}
    {node.type === 'associationClass' && (
      <div>
        <label htmlFor="association-class-edge">Асоціація для класу</label>
        <select
          id="association-class-edge"
          value={node.associationId || ''}
          onChange={(event) => change({ associationId: event.target.value })}
        >
          <option value="">Оберіть асоціацію</option>
          {connections
            .filter(
              (edge) => edge.type === 'association' && ![edge.fromId, edge.toId].includes(node.id),
            )
            .map((edge, index) => (
              <option
                value={edge.id}
                key={edge.id}
              >
                {edge.label || 'Асоціація ' + (index + 1)}
              </option>
            ))}
        </select>
      </div>
    )}
    {node.type === 'usecase' && (
      <div>
        <label htmlFor="extension-points">Точки розширення – по одній у рядку</label>
        <textarea
          id="extension-points"
          value={(node.extensionPoints || []).join('\n')}
          onChange={(event) =>
            change({ extensionPoints: event.target.value.split('\n').slice(0, 30) })
          }
          {...group}
          placeholder="перевірка: перед збереженням"
        />
        <p className="text-xs text-slate-400">
          Відображаються в окремому відділенні варіанта використання.
        </p>
      </div>
    )}
    {node.type === 'combinedFragment' && (
      <>
        <label htmlFor="fragment-operator">Оператор фрагмента</label>
        <select
          id="fragment-operator"
          value={node.fragmentOperator || 'alt'}
          onChange={(event) =>
            change({
              fragmentOperator: event.target.value,
              ...(['opt', 'loop', 'break', 'neg'].includes(event.target.value)
                ? { guards: [node.guards?.[0] || 'умова'] }
                : {}),
            })
          }
        >
          {fragmentOperators.map((operator) => (
            <option key={operator}>{operator}</option>
          ))}
        </select>
        <label htmlFor="fragment-guards">Умови гілок – по одній у рядку</label>
        <textarea
          id="fragment-guards"
          value={(node.guards || ['умова', 'else']).join('\n')}
          onChange={(event) => change({ guards: event.target.value.split('\n').slice(0, 30) })}
          {...group}
        />
      </>
    )}
  </>
);
