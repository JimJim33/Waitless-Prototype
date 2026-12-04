/**
 * WaitLess Prototype - Modern Application Shell & Demo Controller
 *
 * Implements:
 * - High-end header with live telemetry heartbeat indicator
 * - Simulation Scenario Cockpit with one-tap preset triggers
 * - Multi-view layout switcher (All Views, Commuter, Cooperative, PAO)
 * - Device frames toggle (Apple-grade iPhone & Studio Display chassis vs clean grid)
 */

// Display view configurations: [key, label, activeViewsList]
const DISPLAY_MODES = [
  ['all', 'All Views', ['c', 'o', 'p']],
  ['c', 'Commuter Only', ['c']],
  ['o', 'Cooperative Only', ['o']],
  ['p', 'PAO Only', ['p']],
  ['co', 'Commuter + Cooperative', ['c', 'o']],
  ['cp', 'Commuter + PAO', ['c', 'p']],
  ['op', 'Cooperative + PAO', ['o', 'p']],
];
const MODES = DISPLAY_MODES; // Backward-compatible alias

const VIEW_TITLES = {
  c: 'Commuter App',
  o: 'Cooperative Dashboard',
  p: 'PAO Mobile Dashboard',
};
const TITLE = VIEW_TITLES; // Backward-compatible alias

const VIEW_COMPONENTS = {
  c: Commuter,
  o: Coop,
  p: PAO,
};
const COMP = VIEW_COMPONENTS; // Backward-compatible alias

/**
 * Modern Simulation Scenario Cockpit (collapsible drawer)
 */
function DemoControls({ onClose, onToggleFullView } = {}) {
  const state = useStoreState();
  const hasDeviceFrames = state.phone === true;

  const renderActionButton = (label, icon, actionFn, isDanger = false) =>
    h(
      'button',
      {
        className: isDanger ? 'x' : '',
        onClick: () => updateStoreState(actionFn),
      },
      icon && h(icon, { size: 12 }),
      label
    );

  return h(
    'div',
    { className: 'demo-cockpit' },
    // Row 1: Scenarios
    h(
      'div',
      { className: 'demo-group' },
      h('span', { className: 'demo-group-label' }, 'Scenarios'),
      h(
        'div',
        { className: 'demo-cockpit-pills' },
        // Simulate Three-Way Fare Variance / Tamper Signal
        renderActionButton(
          'Simulate Fare Variance / Tamper',
          Icons.ShieldAlert,
          (prev) => {
            const targetVehicle =
              prev.vehicles.find((v) => v.status === 'On Route') || prev.vehicles[0];
            const timestamp = getCurrentTimestamp();
            if (!targetVehicle) return prev;

            return {
              ...prev,
              reconciliation: [
                {
                  id: 'rec_' + timestamp,
                  vehicleId: targetVehicle.id,
                  unit: targetVehicle.unit,
                  routeId: targetVehicle.routeId,
                  shift: 'Live Shift Check',
                  afcsCardTaps: 12,
                  afcsRevenue: 168,
                  cashPassengers: 28,
                  cashRemitted: 330,
                  passengerCount: 58,
                  studentCheckIns: 25,
                  afcsOfflineMins: 22,
                  source: 'Simulated AFCS + PAO Tally',
                  status: 'Open',
                  at: timestamp,
                },
                ...(prev.reconciliation || []),
              ],
              alerts: [
                {
                  id: 'a_rec_' + timestamp,
                  type: 'Fare Variance',
                  vehicleId: targetVehicle.id,
                  msg: `${targetVehicle.unit} shift flagged: 18-passenger variance and 22 min AFCS reader gap — operational review recommended.`,
                  sev: 'High',
                  at: timestamp,
                  status: 'Open',
                },
                ...prev.alerts,
              ],
            };
          }
        ),

        // Demand Surge
        renderActionButton(
          'Trigger Demand Surge',
          Icons.Users,
          (prev) => ({
            ...prev,
            demand: prev.demand.map((d, index) =>
              index === 1
                ? { ...d, count: d.count + 20, level: 'High', at: getCurrentTimestamp() }
                : d
            ),
            alerts: [
              {
                id: 'a' + getCurrentTimestamp(),
                type: 'High Demand',
                msg: 'Critical passenger crowd surge at SM City pickup terminal.',
                sev: 'High',
                at: getCurrentTimestamp(),
                status: 'Open',
              },
              ...prev.alerts,
            ],
          })
        ),

        // Trigger Breakdown
        renderActionButton(
          'Simulate Unit Breakdown',
          Icons.AlertTriangle,
          (prev) => {
            const operatingVehicle = prev.vehicles.find(
              (v) => v.status === 'On Route'
            );
            if (!operatingVehicle) return prev;

            return {
              ...prev,
              vehicles: prev.vehicles.map((v) =>
                v.id === operatingVehicle.id
                  ? { ...v, status: 'Out of Service' }
                  : v
              ),
              alerts: [
                {
                  id: 'a' + getCurrentTimestamp(),
                  type: 'Out of Service',
                  vehicleId: operatingVehicle.id,
                  msg: `${operatingVehicle.unit} reported an unscheduled mechanical breakdown.`,
                  sev: 'High',
                  at: getCurrentTimestamp(),
                  status: 'Open',
                },
                ...prev.alerts,
              ],
            };
          }
        ),

        // Heavy Traffic Jam
        renderActionButton(
          'Inject Heavy Traffic',
          Icons.Clock,
          (prev) => ({
            ...prev,
            traffic: prev.traffic.map((t, index) =>
              index === 0
                ? { ...t, level: 'Heavy', at: getCurrentTimestamp(), src: 'Simulated' }
                : t
            ),
          })
        ),

        // Limited Seats Capacity
        renderActionButton(
          'Low Seat Capacity',
          Icons.Bus,
          (prev) => {
            const operatingVehicle = prev.vehicles.find(
              (v) => v.status === 'On Route'
            );
            if (!operatingVehicle) return prev;

            return {
              ...prev,
              vehicles: prev.vehicles.map((v) =>
                v.id === operatingVehicle.id
                  ? { ...v, avail: 2, seatSrc: 'Simulated' }
                  : v
              ),
            };
          }
        ),

        // Inject PAO Sample Observation
        renderActionButton(
          'PAO Observation',
          Icons.MapPin,
          (prev) => ({
            ...prev,
            obs: [
              {
                id: 'o' + getCurrentTimestamp(),
                type: 'Jeepney Shortage',
                loc: 'Mandurriao',
                sev: 'High',
                desc: 'Severe bottleneck at station, passenger queue exceeding terminal capacity.',
                at: getCurrentTimestamp(),
              },
              ...prev.obs,
            ],
          })
        )
      )
    ),

    // Row 2: System & View Controls
    h(
      'div',
      { className: 'demo-group' },
      h('span', { className: 'demo-group-label' }, 'System & View'),
      h(
        'div',
        { className: 'demo-cockpit-pills' },
        renderActionButton(
          state.link ? 'Fleet Feed: Live' : 'Fleet Feed: Delayed',
          Icons.Signal,
          (prev) => ({ ...prev, link: !prev.link })
        ),
        renderActionButton(
          hasDeviceFrames ? 'Device Mockups: On' : 'Device Mockups: Off',
          hasDeviceFrames ? Icons.Smartphone : Icons.Monitor,
          (prev) => ({ ...prev, phone: !(prev.phone === true) })
        ),
        onToggleFullView &&
          h(
            'button',
            {
              onClick: onToggleFullView,
            },
            h(Icons.Monitor, { size: 12 }),
            'Full View (Ctrl+Shift+D)'
          ),
        renderActionButton(
          'Reset Demo Data',
          Icons.Refresh,
          (prev) =>
            confirm('Reset all demo fleet, route, and traffic data?')
              ? createInitialSeedData()
              : prev
        ),
        h(
          'button',
          {
            className: 'x',
            onClick: () => {
              if (confirm('Clear local browser storage and reinitialize prototype?')) {
                try {
                  localStorage.removeItem(STORAGE_KEY);
                } catch (e) {}
                storeState = createInitialSeedData();
                S = storeState;
                saveStoreState();
                subscribers.forEach((c) => c());
              }
            },
          },
          h(Icons.Trash, { size: 12 }),
          'Clear Storage'
        ),
        onClose &&
          h(
            'button',
            {
              onClick: onClose,
              style: { marginLeft: 'auto' },
            },
            'Close'
          )
      )
    )
  );
}
const Demo = DemoControls; // Backward-compatible alias

/**
 * Main Application Shell Component
 */
function App() {
  const state = useStoreState();
  const [showDemo, setShowDemo] = useState(false);
  const [hideChrome, setHideChrome] = useState(false);
  const [shortcutHint, setShortcutHint] = useState('');

  const toggleFullView = () => {
    setShowDemo(false);
    setHideChrome((prev) => {
      const next = !prev;
      setShortcutHint(
        next ? 'Full View Mode — Press Ctrl+Shift+D to show demo tools' : ''
      );
      return next;
    });
  };

  useEffect(() => {
    const handleKeyDown = (e) => {
      if ((e.ctrlKey || e.metaKey) && e.shiftKey && e.key && e.key.toLowerCase() === 'd') {
        e.preventDefault();
        toggleFullView();
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, []);

  useEffect(() => {
    if (!shortcutHint) return;
    const timer = setTimeout(() => setShortcutHint(''), 2500);
    return () => clearTimeout(timer);
  }, [shortcutHint]);

  const currentMode =
    DISPLAY_MODES.find((m) => m[0] === state.mode) ||
    DISPLAY_MODES.find((m) => m[0] === 'o') ||
    DISPLAY_MODES[0];
  const visibleViews = currentMode[2];
  const hasDeviceFrames = state.phone === true;
  const isSingleCleanView = !hasDeviceFrames && visibleViews.length === 1;

  const personaTabs = [
    ['o', 'Cooperative'],
    ['c', 'Commuter'],
    ['p', 'PAO Monitor'],
    ['all', 'Compare All'],
  ];

  return h(
    'div',
    null,
    // Clean 3-Zone Header (hidden in Full View Mode)
    !hideChrome &&
      h(
        'header',
        { className: 'app-header' },
        // Left: Brand
        h(
          'div',
          { className: 'header-brand' },
          h('span', { className: 'logo' }, 'W'),
          h(
            'div',
            { className: 'brand' },
            h('b', null, 'WaitLess'),
            h('small', null, 'Iloilo PUV Operations')
          )
        ),

        // Center: 1-Click Persona Switcher
        h(
          'nav',
          { className: 'header-tabs', 'aria-label': 'Workspace views' },
          personaTabs.map(([modeKey, label]) =>
            h(
              'button',
              {
                key: modeKey,
                className: state.mode === modeKey ? 'p' : '',
                onClick: () =>
                  updateStoreState((prev) => ({ ...prev, mode: modeKey })),
              },
              label
            )
          )
        ),

        // Right: Live Simulation Toggle + Demo Controls Drawer Button
        h(
          'div',
          { className: 'header-actions' },
          h(
            'button',
            {
              className: `live-pill ${state.sim ? 'is-live' : 'is-paused'}`,
              onClick: () =>
                updateStoreState((prev) => ({ ...prev, sim: !prev.sim })),
              title: state.sim
                ? 'Click to pause fleet simulation'
                : 'Click to resume fleet simulation',
            },
            h('span', { className: 'live-dot' }),
            state.sim ? 'Live' : 'Paused'
          ),
          h(
            'button',
            {
              className: showDemo ? 'p' : '',
              'aria-expanded': showDemo,
              onClick: () => setShowDemo(!showDemo),
              style: {
                borderRadius: 'var(--radius-full)',
                padding: '6px 12px',
                fontSize: 12,
                fontWeight: 600,
              },
            },
            h(Icons.Sliders, { size: 13 }),
            'Demo Controls'
          )
        )
      ),

    // Collapsible Simulation Scenario Drawer (hidden by default and in Full View Mode)
    !hideChrome &&
      showDemo &&
      h(DemoControls, {
        onClose: () => setShowDemo(false),
        onToggleFullView: toggleFullView,
      }),

    // Main Workspace Viewport
    isSingleCleanView
      ? (() => {
          const viewKey = visibleViews[0];
          const Component = VIEW_COMPONENTS[viewKey];
          const isMobileView = viewKey === 'c' || viewKey === 'p';

          return h(
            'main',
            {
              className: `workspace-shell ${
                isMobileView ? 'single-mobile' : 'single-desktop'
              }${hideChrome ? ' full-view' : ''}`,
            },
            h(
              'section',
              {
                className: 'panel clean-panel',
                'aria-label': VIEW_TITLES[viewKey],
              },
              isMobileView &&
                !hideChrome &&
                h(
                  'h2',
                  null,
                  h(
                    'span',
                    { className: 'ico' },
                    h(viewKey === 'c' ? Icons.Smartphone : Icons.MapPin, {
                      size: 16,
                    })
                  ),
                  h(
                    'span',
                    null,
                    VIEW_TITLES[viewKey],
                    h(
                      'small',
                      null,
                      viewKey === 'c'
                        ? 'Commuter Mobile Passenger View'
                        : 'PAO Field Terminal View'
                    )
                  )
                ),
              h(Component)
            ),
            state.second && viewKey === 'o' && h(SecondScreen)
          );
        })()
      : h(
          'main',
          {
            className: `grid ${hasDeviceFrames ? 'fr' : ''} ${
              hideChrome ? 'full-view' : ''
            }`.trim(),
            style: hasDeviceFrames
              ? {}
              : {
                  gridTemplateColumns: `repeat(auto-fit, minmax(${
                    visibleViews.length > 2 ? '340px' : '420px'
                  }, 1fr))`,
                },
          },
          ['c', 'o', 'p'].map((viewKey) => {
            const Component = VIEW_COMPONENTS[viewKey];
            const isVisible = visibleViews.includes(viewKey);

            const frameClass = hasDeviceFrames
              ? viewKey === 'o'
                ? ' mon'
                : ' ph'
              : '';
            const wrapperClass = hasDeviceFrames && viewKey === 'o' ? 'devm' : '';

            const iconComponent =
              viewKey === 'c'
                ? Icons.Smartphone
                : viewKey === 'o'
                ? Icons.Monitor
                : Icons.MapPin;

            return h(
              'div',
              {
                key: viewKey,
                className: wrapperClass,
                style: { display: isVisible ? 'block' : 'none' },
              },
              h(
                'section',
                {
                  key: viewKey,
                  className: `panel${frameClass}`,
                  style: { display: isVisible ? 'block' : 'none' },
                  'aria-label': VIEW_TITLES[viewKey],
                },
                h(
                  'h2',
                  null,
                  h('span', { className: 'ico' }, h(iconComponent, { size: 16 })),
                  h(
                    'span',
                    null,
                    VIEW_TITLES[viewKey],
                    h(
                      'small',
                      null,
                      {
                        c: 'Commuter Mobile Passenger App',
                        o: 'Cooperative Operations Center',
                        p: 'PAO Field Terminal Monitor',
                      }[viewKey]
                    )
                  )
                ),
                h(Component)
              )
            );
          }),
          // Embedded second screen display if enabled
          state.second && visibleViews.includes('o') && h(SecondScreen)
        ),

    // Transient Full View shortcut toast
    shortcutHint &&
      h(
        'div',
        { className: 'shortcut-toast', role: 'status', 'aria-live': 'polite' },
        shortcutHint
      )
  );
}

window.WaitLessApp = {
  DISPLAY_MODES,
  MODES,
  VIEW_TITLES,
  TITLE,
  VIEW_COMPONENTS,
  COMP,
  DemoControls,
  Demo,
  App,
};
