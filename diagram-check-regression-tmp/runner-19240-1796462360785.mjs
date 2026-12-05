var __create = Object.create;
var __defProp = Object.defineProperty;
var __getOwnPropDesc = Object.getOwnPropertyDescriptor;
var __getOwnPropNames = Object.getOwnPropertyNames;
var __getProtoOf = Object.getPrototypeOf;
var __hasOwnProp = Object.prototype.hasOwnProperty;
var __commonJS = (cb, mod) => function __require() {
  return mod || (0, cb[__getOwnPropNames(cb)[0]])((mod = { exports: {} }).exports, mod), mod.exports;
};
var __copyProps = (to, from, except, desc) => {
  if (from && typeof from === "object" || typeof from === "function") {
    for (let key of __getOwnPropNames(from))
      if (!__hasOwnProp.call(to, key) && key !== except)
        __defProp(to, key, { get: () => from[key], enumerable: !(desc = __getOwnPropDesc(from, key)) || desc.enumerable });
  }
  return to;
};
var __toESM = (mod, isNodeMode, target) => (target = mod != null ? __create(__getProtoOf(mod)) : {}, __copyProps(
  // If the importer is in node compatibility mode or this is not an ESM
  // file that has been converted to a CommonJS file using a Babel-
  // compatible transform (i.e. "__esModule" has not been set), then set
  // "default" to the CommonJS "module.exports" for node compatibility.
  isNodeMode || !mod || !mod.__esModule ? __defProp(target, "default", { value: mod, enumerable: true }) : target,
  mod
));

// node_modules/react/cjs/react.production.js
var require_react_production = __commonJS({
  "node_modules/react/cjs/react.production.js"(exports) {
    "use strict";
    var REACT_ELEMENT_TYPE = Symbol.for("react.transitional.element");
    var REACT_PORTAL_TYPE = Symbol.for("react.portal");
    var REACT_FRAGMENT_TYPE = Symbol.for("react.fragment");
    var REACT_STRICT_MODE_TYPE = Symbol.for("react.strict_mode");
    var REACT_PROFILER_TYPE = Symbol.for("react.profiler");
    var REACT_CONSUMER_TYPE = Symbol.for("react.consumer");
    var REACT_CONTEXT_TYPE = Symbol.for("react.context");
    var REACT_FORWARD_REF_TYPE = Symbol.for("react.forward_ref");
    var REACT_SUSPENSE_TYPE = Symbol.for("react.suspense");
    var REACT_MEMO_TYPE = Symbol.for("react.memo");
    var REACT_LAZY_TYPE = Symbol.for("react.lazy");
    var REACT_ACTIVITY_TYPE = Symbol.for("react.activity");
    var MAYBE_ITERATOR_SYMBOL = Symbol.iterator;
    function getIteratorFn(maybeIterable) {
      if (null === maybeIterable || "object" !== typeof maybeIterable) return null;
      maybeIterable = MAYBE_ITERATOR_SYMBOL && maybeIterable[MAYBE_ITERATOR_SYMBOL] || maybeIterable["@@iterator"];
      return "function" === typeof maybeIterable ? maybeIterable : null;
    }
    var ReactNoopUpdateQueue = {
      isMounted: function() {
        return false;
      },
      enqueueForceUpdate: function() {
      },
      enqueueReplaceState: function() {
      },
      enqueueSetState: function() {
      }
    };
    var assign = Object.assign;
    var emptyObject = {};
    function Component(props, context, updater) {
      this.props = props;
      this.context = context;
      this.refs = emptyObject;
      this.updater = updater || ReactNoopUpdateQueue;
    }
    Component.prototype.isReactComponent = {};
    Component.prototype.setState = function(partialState, callback) {
      if ("object" !== typeof partialState && "function" !== typeof partialState && null != partialState)
        throw Error(
          "takes an object of state variables to update or a function which returns an object of state variables."
        );
      this.updater.enqueueSetState(this, partialState, callback, "setState");
    };
    Component.prototype.forceUpdate = function(callback) {
      this.updater.enqueueForceUpdate(this, callback, "forceUpdate");
    };
    function ComponentDummy() {
    }
    ComponentDummy.prototype = Component.prototype;
    function PureComponent(props, context, updater) {
      this.props = props;
      this.context = context;
      this.refs = emptyObject;
      this.updater = updater || ReactNoopUpdateQueue;
    }
    var pureComponentPrototype = PureComponent.prototype = new ComponentDummy();
    pureComponentPrototype.constructor = PureComponent;
    assign(pureComponentPrototype, Component.prototype);
    pureComponentPrototype.isPureReactComponent = true;
    var isArrayImpl = Array.isArray;
    function noop2() {
    }
    var ReactSharedInternals = { H: null, A: null, T: null, S: null };
    var hasOwnProperty = Object.prototype.hasOwnProperty;
    function ReactElement(type, key, props) {
      var refProp = props.ref;
      return {
        $$typeof: REACT_ELEMENT_TYPE,
        type,
        key,
        ref: void 0 !== refProp ? refProp : null,
        props
      };
    }
    function cloneAndReplaceKey(oldElement, newKey) {
      return ReactElement(oldElement.type, newKey, oldElement.props);
    }
    function isValidElement2(object) {
      return "object" === typeof object && null !== object && object.$$typeof === REACT_ELEMENT_TYPE;
    }
    function escape2(key) {
      var escaperLookup = { "=": "=0", ":": "=2" };
      return "$" + key.replace(/[=:]/g, function(match) {
        return escaperLookup[match];
      });
    }
    var userProvidedKeyEscapeRegex = /\/+/g;
    function getElementKey(element, index) {
      return "object" === typeof element && null !== element && null != element.key ? escape2("" + element.key) : index.toString(36);
    }
    function resolveThenable(thenable) {
      switch (thenable.status) {
        case "fulfilled":
          return thenable.value;
        case "rejected":
          throw thenable.reason;
        default:
          switch ("string" === typeof thenable.status ? thenable.then(noop2, noop2) : (thenable.status = "pending", thenable.then(
            function(fulfilledValue) {
              "pending" === thenable.status && (thenable.status = "fulfilled", thenable.value = fulfilledValue);
            },
            function(error) {
              "pending" === thenable.status && (thenable.status = "rejected", thenable.reason = error);
            }
          )), thenable.status) {
            case "fulfilled":
              return thenable.value;
            case "rejected":
              throw thenable.reason;
          }
      }
      throw thenable;
    }
    function mapIntoArray(children, array, escapedPrefix, nameSoFar, callback) {
      var type = typeof children;
      if ("undefined" === type || "boolean" === type) children = null;
      var invokeCallback = false;
      if (null === children) invokeCallback = true;
      else
        switch (type) {
          case "bigint":
          case "string":
          case "number":
            invokeCallback = true;
            break;
          case "object":
            switch (children.$$typeof) {
              case REACT_ELEMENT_TYPE:
              case REACT_PORTAL_TYPE:
                invokeCallback = true;
                break;
              case REACT_LAZY_TYPE:
                return invokeCallback = children._init, mapIntoArray(
                  invokeCallback(children._payload),
                  array,
                  escapedPrefix,
                  nameSoFar,
                  callback
                );
            }
        }
      if (invokeCallback)
        return callback = callback(children), invokeCallback = "" === nameSoFar ? "." + getElementKey(children, 0) : nameSoFar, isArrayImpl(callback) ? (escapedPrefix = "", null != invokeCallback && (escapedPrefix = invokeCallback.replace(userProvidedKeyEscapeRegex, "$&/") + "/"), mapIntoArray(callback, array, escapedPrefix, "", function(c) {
          return c;
        })) : null != callback && (isValidElement2(callback) && (callback = cloneAndReplaceKey(
          callback,
          escapedPrefix + (null == callback.key || children && children.key === callback.key ? "" : ("" + callback.key).replace(
            userProvidedKeyEscapeRegex,
            "$&/"
          ) + "/") + invokeCallback
        )), array.push(callback)), 1;
      invokeCallback = 0;
      var nextNamePrefix = "" === nameSoFar ? "." : nameSoFar + ":";
      if (isArrayImpl(children))
        for (var i = 0; i < children.length; i++)
          nameSoFar = children[i], type = nextNamePrefix + getElementKey(nameSoFar, i), invokeCallback += mapIntoArray(
            nameSoFar,
            array,
            escapedPrefix,
            type,
            callback
          );
      else if (i = getIteratorFn(children), "function" === typeof i)
        for (children = i.call(children), i = 0; !(nameSoFar = children.next()).done; )
          nameSoFar = nameSoFar.value, type = nextNamePrefix + getElementKey(nameSoFar, i++), invokeCallback += mapIntoArray(
            nameSoFar,
            array,
            escapedPrefix,
            type,
            callback
          );
      else if ("object" === type) {
        if ("function" === typeof children.then)
          return mapIntoArray(
            resolveThenable(children),
            array,
            escapedPrefix,
            nameSoFar,
            callback
          );
        array = String(children);
        throw Error(
          "Objects are not valid as a React child (found: " + ("[object Object]" === array ? "object with keys {" + Object.keys(children).join(", ") + "}" : array) + "). If you meant to render a collection of children, use an array instead."
        );
      }
      return invokeCallback;
    }
    function mapChildren(children, func, context) {
      if (null == children) return children;
      var result = [], count = 0;
      mapIntoArray(children, result, "", "", function(child) {
        return func.call(context, child, count++);
      });
      return result;
    }
    function lazyInitializer(payload) {
      if (-1 === payload._status) {
        var ctor = payload._result;
        ctor = ctor();
        ctor.then(
          function(moduleObject) {
            if (0 === payload._status || -1 === payload._status)
              payload._status = 1, payload._result = moduleObject;
          },
          function(error) {
            if (0 === payload._status || -1 === payload._status)
              payload._status = 2, payload._result = error;
          }
        );
        -1 === payload._status && (payload._status = 0, payload._result = ctor);
      }
      if (1 === payload._status) return payload._result.default;
      throw payload._result;
    }
    var reportGlobalError = "function" === typeof reportError ? reportError : function(error) {
      if ("object" === typeof window && "function" === typeof window.ErrorEvent) {
        var event = new window.ErrorEvent("error", {
          bubbles: true,
          cancelable: true,
          message: "object" === typeof error && null !== error && "string" === typeof error.message ? String(error.message) : String(error),
          error
        });
        if (!window.dispatchEvent(event)) return;
      } else if ("object" === typeof process && "function" === typeof process.emit) {
        process.emit("uncaughtException", error);
        return;
      }
      console.error(error);
    };
    var Children2 = {
      map: mapChildren,
      forEach: function(children, forEachFunc, forEachContext) {
        mapChildren(
          children,
          function() {
            forEachFunc.apply(this, arguments);
          },
          forEachContext
        );
      },
      count: function(children) {
        var n = 0;
        mapChildren(children, function() {
          n++;
        });
        return n;
      },
      toArray: function(children) {
        return mapChildren(children, function(child) {
          return child;
        }) || [];
      },
      only: function(children) {
        if (!isValidElement2(children))
          throw Error(
            "React.Children.only expected to receive a single React element child."
          );
        return children;
      }
    };
    exports.Activity = REACT_ACTIVITY_TYPE;
    exports.Children = Children2;
    exports.Component = Component;
    exports.Fragment = REACT_FRAGMENT_TYPE;
    exports.Profiler = REACT_PROFILER_TYPE;
    exports.PureComponent = PureComponent;
    exports.StrictMode = REACT_STRICT_MODE_TYPE;
    exports.Suspense = REACT_SUSPENSE_TYPE;
    exports.__CLIENT_INTERNALS_DO_NOT_USE_OR_WARN_USERS_THEY_CANNOT_UPGRADE = ReactSharedInternals;
    exports.__COMPILER_RUNTIME = {
      __proto__: null,
      c: function(size) {
        return ReactSharedInternals.H.useMemoCache(size);
      }
    };
    exports.cache = function(fn) {
      return function() {
        return fn.apply(null, arguments);
      };
    };
    exports.cacheSignal = function() {
      return null;
    };
    exports.cloneElement = function(element, config, children) {
      if (null === element || void 0 === element)
        throw Error(
          "The argument must be a React element, but you passed " + element + "."
        );
      var props = assign({}, element.props), key = element.key;
      if (null != config)
        for (propName in void 0 !== config.key && (key = "" + config.key), config)
          !hasOwnProperty.call(config, propName) || "key" === propName || "__self" === propName || "__source" === propName || "ref" === propName && void 0 === config.ref || (props[propName] = config[propName]);
      var propName = arguments.length - 2;
      if (1 === propName) props.children = children;
      else if (1 < propName) {
        for (var childArray = Array(propName), i = 0; i < propName; i++)
          childArray[i] = arguments[i + 2];
        props.children = childArray;
      }
      return ReactElement(element.type, key, props);
    };
    exports.createContext = function(defaultValue) {
      defaultValue = {
        $$typeof: REACT_CONTEXT_TYPE,
        _currentValue: defaultValue,
        _currentValue2: defaultValue,
        _threadCount: 0,
        Provider: null,
        Consumer: null
      };
      defaultValue.Provider = defaultValue;
      defaultValue.Consumer = {
        $$typeof: REACT_CONSUMER_TYPE,
        _context: defaultValue
      };
      return defaultValue;
    };
    exports.createElement = function(type, config, children) {
      var propName, props = {}, key = null;
      if (null != config)
        for (propName in void 0 !== config.key && (key = "" + config.key), config)
          hasOwnProperty.call(config, propName) && "key" !== propName && "__self" !== propName && "__source" !== propName && (props[propName] = config[propName]);
      var childrenLength = arguments.length - 2;
      if (1 === childrenLength) props.children = children;
      else if (1 < childrenLength) {
        for (var childArray = Array(childrenLength), i = 0; i < childrenLength; i++)
          childArray[i] = arguments[i + 2];
        props.children = childArray;
      }
      if (type && type.defaultProps)
        for (propName in childrenLength = type.defaultProps, childrenLength)
          void 0 === props[propName] && (props[propName] = childrenLength[propName]);
      return ReactElement(type, key, props);
    };
    exports.createRef = function() {
      return { current: null };
    };
    exports.forwardRef = function(render) {
      return { $$typeof: REACT_FORWARD_REF_TYPE, render };
    };
    exports.isValidElement = isValidElement2;
    exports.lazy = function(ctor) {
      return {
        $$typeof: REACT_LAZY_TYPE,
        _payload: { _status: -1, _result: ctor },
        _init: lazyInitializer
      };
    };
    exports.memo = function(type, compare) {
      return {
        $$typeof: REACT_MEMO_TYPE,
        type,
        compare: void 0 === compare ? null : compare
      };
    };
    exports.startTransition = function(scope) {
      var prevTransition = ReactSharedInternals.T, currentTransition = {};
      ReactSharedInternals.T = currentTransition;
      try {
        var returnValue = scope(), onStartTransitionFinish = ReactSharedInternals.S;
        null !== onStartTransitionFinish && onStartTransitionFinish(currentTransition, returnValue);
        "object" === typeof returnValue && null !== returnValue && "function" === typeof returnValue.then && returnValue.then(noop2, reportGlobalError);
      } catch (error) {
        reportGlobalError(error);
      } finally {
        null !== prevTransition && null !== currentTransition.types && (prevTransition.types = currentTransition.types), ReactSharedInternals.T = prevTransition;
      }
    };
    exports.unstable_useCacheRefresh = function() {
      return ReactSharedInternals.H.useCacheRefresh();
    };
    exports.use = function(usable) {
      return ReactSharedInternals.H.use(usable);
    };
    exports.useActionState = function(action, initialState, permalink) {
      return ReactSharedInternals.H.useActionState(action, initialState, permalink);
    };
    exports.useCallback = function(callback, deps) {
      return ReactSharedInternals.H.useCallback(callback, deps);
    };
    exports.useContext = function(Context) {
      return ReactSharedInternals.H.useContext(Context);
    };
    exports.useDebugValue = function() {
    };
    exports.useDeferredValue = function(value, initialValue) {
      return ReactSharedInternals.H.useDeferredValue(value, initialValue);
    };
    exports.useEffect = function(create2, deps) {
      return ReactSharedInternals.H.useEffect(create2, deps);
    };
    exports.useEffectEvent = function(callback) {
      return ReactSharedInternals.H.useEffectEvent(callback);
    };
    exports.useId = function() {
      return ReactSharedInternals.H.useId();
    };
    exports.useImperativeHandle = function(ref, create2, deps) {
      return ReactSharedInternals.H.useImperativeHandle(ref, create2, deps);
    };
    exports.useInsertionEffect = function(create2, deps) {
      return ReactSharedInternals.H.useInsertionEffect(create2, deps);
    };
    exports.useLayoutEffect = function(create2, deps) {
      return ReactSharedInternals.H.useLayoutEffect(create2, deps);
    };
    exports.useMemo = function(create2, deps) {
      return ReactSharedInternals.H.useMemo(create2, deps);
    };
    exports.useOptimistic = function(passthrough, reducer) {
      return ReactSharedInternals.H.useOptimistic(passthrough, reducer);
    };
    exports.useReducer = function(reducer, initialArg, init2) {
      return ReactSharedInternals.H.useReducer(reducer, initialArg, init2);
    };
    exports.useRef = function(initialValue) {
      return ReactSharedInternals.H.useRef(initialValue);
    };
    exports.useState = function(initialState) {
      return ReactSharedInternals.H.useState(initialState);
    };
    exports.useSyncExternalStore = function(subscribe, getSnapshot, getServerSnapshot) {
      return ReactSharedInternals.H.useSyncExternalStore(
        subscribe,
        getSnapshot,
        getServerSnapshot
      );
    };
    exports.useTransition = function() {
      return ReactSharedInternals.H.useTransition();
    };
    exports.version = "19.2.7";
  }
});

// node_modules/react/cjs/react.development.js
var require_react_development = __commonJS({
  "node_modules/react/cjs/react.development.js"(exports, module) {
    "use strict";
    "production" !== process.env.NODE_ENV && function() {
      function defineDeprecationWarning(methodName, info) {
        Object.defineProperty(Component.prototype, methodName, {
          get: function() {
            console.warn(
              "%s(...) is deprecated in plain JavaScript React classes. %s",
              info[0],
              info[1]
            );
          }
        });
      }
      function getIteratorFn(maybeIterable) {
        if (null === maybeIterable || "object" !== typeof maybeIterable)
          return null;
        maybeIterable = MAYBE_ITERATOR_SYMBOL && maybeIterable[MAYBE_ITERATOR_SYMBOL] || maybeIterable["@@iterator"];
        return "function" === typeof maybeIterable ? maybeIterable : null;
      }
      function warnNoop(publicInstance, callerName) {
        publicInstance = (publicInstance = publicInstance.constructor) && (publicInstance.displayName || publicInstance.name) || "ReactClass";
        var warningKey = publicInstance + "." + callerName;
        didWarnStateUpdateForUnmountedComponent[warningKey] || (console.error(
          "Can't call %s on a component that is not yet mounted. This is a no-op, but it might indicate a bug in your application. Instead, assign to `this.state` directly or define a `state = {};` class property with the desired state in the %s component.",
          callerName,
          publicInstance
        ), didWarnStateUpdateForUnmountedComponent[warningKey] = true);
      }
      function Component(props, context, updater) {
        this.props = props;
        this.context = context;
        this.refs = emptyObject;
        this.updater = updater || ReactNoopUpdateQueue;
      }
      function ComponentDummy() {
      }
      function PureComponent(props, context, updater) {
        this.props = props;
        this.context = context;
        this.refs = emptyObject;
        this.updater = updater || ReactNoopUpdateQueue;
      }
      function noop2() {
      }
      function testStringCoercion(value) {
        return "" + value;
      }
      function checkKeyStringCoercion(value) {
        try {
          testStringCoercion(value);
          var JSCompiler_inline_result = false;
        } catch (e) {
          JSCompiler_inline_result = true;
        }
        if (JSCompiler_inline_result) {
          JSCompiler_inline_result = console;
          var JSCompiler_temp_const = JSCompiler_inline_result.error;
          var JSCompiler_inline_result$jscomp$0 = "function" === typeof Symbol && Symbol.toStringTag && value[Symbol.toStringTag] || value.constructor.name || "Object";
          JSCompiler_temp_const.call(
            JSCompiler_inline_result,
            "The provided key is an unsupported type %s. This value must be coerced to a string before using it here.",
            JSCompiler_inline_result$jscomp$0
          );
          return testStringCoercion(value);
        }
      }
      function getComponentNameFromType(type) {
        if (null == type) return null;
        if ("function" === typeof type)
          return type.$$typeof === REACT_CLIENT_REFERENCE ? null : type.displayName || type.name || null;
        if ("string" === typeof type) return type;
        switch (type) {
          case REACT_FRAGMENT_TYPE:
            return "Fragment";
          case REACT_PROFILER_TYPE:
            return "Profiler";
          case REACT_STRICT_MODE_TYPE:
            return "StrictMode";
          case REACT_SUSPENSE_TYPE:
            return "Suspense";
          case REACT_SUSPENSE_LIST_TYPE:
            return "SuspenseList";
          case REACT_ACTIVITY_TYPE:
            return "Activity";
        }
        if ("object" === typeof type)
          switch ("number" === typeof type.tag && console.error(
            "Received an unexpected object in getComponentNameFromType(). This is likely a bug in React. Please file an issue."
          ), type.$$typeof) {
            case REACT_PORTAL_TYPE:
              return "Portal";
            case REACT_CONTEXT_TYPE:
              return type.displayName || "Context";
            case REACT_CONSUMER_TYPE:
              return (type._context.displayName || "Context") + ".Consumer";
            case REACT_FORWARD_REF_TYPE:
              var innerType = type.render;
              type = type.displayName;
              type || (type = innerType.displayName || innerType.name || "", type = "" !== type ? "ForwardRef(" + type + ")" : "ForwardRef");
              return type;
            case REACT_MEMO_TYPE:
              return innerType = type.displayName || null, null !== innerType ? innerType : getComponentNameFromType(type.type) || "Memo";
            case REACT_LAZY_TYPE:
              innerType = type._payload;
              type = type._init;
              try {
                return getComponentNameFromType(type(innerType));
              } catch (x) {
              }
          }
        return null;
      }
      function getTaskName(type) {
        if (type === REACT_FRAGMENT_TYPE) return "<>";
        if ("object" === typeof type && null !== type && type.$$typeof === REACT_LAZY_TYPE)
          return "<...>";
        try {
          var name = getComponentNameFromType(type);
          return name ? "<" + name + ">" : "<...>";
        } catch (x) {
          return "<...>";
        }
      }
      function getOwner() {
        var dispatcher = ReactSharedInternals.A;
        return null === dispatcher ? null : dispatcher.getOwner();
      }
      function UnknownOwner() {
        return Error("react-stack-top-frame");
      }
      function hasValidKey(config) {
        if (hasOwnProperty.call(config, "key")) {
          var getter = Object.getOwnPropertyDescriptor(config, "key").get;
          if (getter && getter.isReactWarning) return false;
        }
        return void 0 !== config.key;
      }
      function defineKeyPropWarningGetter(props, displayName) {
        function warnAboutAccessingKey() {
          specialPropKeyWarningShown || (specialPropKeyWarningShown = true, console.error(
            "%s: `key` is not a prop. Trying to access it will result in `undefined` being returned. If you need to access the same value within the child component, you should pass it as a different prop. (https://react.dev/link/special-props)",
            displayName
          ));
        }
        warnAboutAccessingKey.isReactWarning = true;
        Object.defineProperty(props, "key", {
          get: warnAboutAccessingKey,
          configurable: true
        });
      }
      function elementRefGetterWithDeprecationWarning() {
        var componentName4 = getComponentNameFromType(this.type);
        didWarnAboutElementRef[componentName4] || (didWarnAboutElementRef[componentName4] = true, console.error(
          "Accessing element.ref was removed in React 19. ref is now a regular prop. It will be removed from the JSX Element type in a future release."
        ));
        componentName4 = this.props.ref;
        return void 0 !== componentName4 ? componentName4 : null;
      }
      function ReactElement(type, key, props, owner, debugStack, debugTask) {
        var refProp = props.ref;
        type = {
          $$typeof: REACT_ELEMENT_TYPE,
          type,
          key,
          props,
          _owner: owner
        };
        null !== (void 0 !== refProp ? refProp : null) ? Object.defineProperty(type, "ref", {
          enumerable: false,
          get: elementRefGetterWithDeprecationWarning
        }) : Object.defineProperty(type, "ref", { enumerable: false, value: null });
        type._store = {};
        Object.defineProperty(type._store, "validated", {
          configurable: false,
          enumerable: false,
          writable: true,
          value: 0
        });
        Object.defineProperty(type, "_debugInfo", {
          configurable: false,
          enumerable: false,
          writable: true,
          value: null
        });
        Object.defineProperty(type, "_debugStack", {
          configurable: false,
          enumerable: false,
          writable: true,
          value: debugStack
        });
        Object.defineProperty(type, "_debugTask", {
          configurable: false,
          enumerable: false,
          writable: true,
          value: debugTask
        });
        Object.freeze && (Object.freeze(type.props), Object.freeze(type));
        return type;
      }
      function cloneAndReplaceKey(oldElement, newKey) {
        newKey = ReactElement(
          oldElement.type,
          newKey,
          oldElement.props,
          oldElement._owner,
          oldElement._debugStack,
          oldElement._debugTask
        );
        oldElement._store && (newKey._store.validated = oldElement._store.validated);
        return newKey;
      }
      function validateChildKeys(node) {
        isValidElement2(node) ? node._store && (node._store.validated = 1) : "object" === typeof node && null !== node && node.$$typeof === REACT_LAZY_TYPE && ("fulfilled" === node._payload.status ? isValidElement2(node._payload.value) && node._payload.value._store && (node._payload.value._store.validated = 1) : node._store && (node._store.validated = 1));
      }
      function isValidElement2(object) {
        return "object" === typeof object && null !== object && object.$$typeof === REACT_ELEMENT_TYPE;
      }
      function escape2(key) {
        var escaperLookup = { "=": "=0", ":": "=2" };
        return "$" + key.replace(/[=:]/g, function(match) {
          return escaperLookup[match];
        });
      }
      function getElementKey(element, index) {
        return "object" === typeof element && null !== element && null != element.key ? (checkKeyStringCoercion(element.key), escape2("" + element.key)) : index.toString(36);
      }
      function resolveThenable(thenable) {
        switch (thenable.status) {
          case "fulfilled":
            return thenable.value;
          case "rejected":
            throw thenable.reason;
          default:
            switch ("string" === typeof thenable.status ? thenable.then(noop2, noop2) : (thenable.status = "pending", thenable.then(
              function(fulfilledValue) {
                "pending" === thenable.status && (thenable.status = "fulfilled", thenable.value = fulfilledValue);
              },
              function(error) {
                "pending" === thenable.status && (thenable.status = "rejected", thenable.reason = error);
              }
            )), thenable.status) {
              case "fulfilled":
                return thenable.value;
              case "rejected":
                throw thenable.reason;
            }
        }
        throw thenable;
      }
      function mapIntoArray(children, array, escapedPrefix, nameSoFar, callback) {
        var type = typeof children;
        if ("undefined" === type || "boolean" === type) children = null;
        var invokeCallback = false;
        if (null === children) invokeCallback = true;
        else
          switch (type) {
            case "bigint":
            case "string":
            case "number":
              invokeCallback = true;
              break;
            case "object":
              switch (children.$$typeof) {
                case REACT_ELEMENT_TYPE:
                case REACT_PORTAL_TYPE:
                  invokeCallback = true;
                  break;
                case REACT_LAZY_TYPE:
                  return invokeCallback = children._init, mapIntoArray(
                    invokeCallback(children._payload),
                    array,
                    escapedPrefix,
                    nameSoFar,
                    callback
                  );
              }
          }
        if (invokeCallback) {
          invokeCallback = children;
          callback = callback(invokeCallback);
          var childKey = "" === nameSoFar ? "." + getElementKey(invokeCallback, 0) : nameSoFar;
          isArrayImpl(callback) ? (escapedPrefix = "", null != childKey && (escapedPrefix = childKey.replace(userProvidedKeyEscapeRegex, "$&/") + "/"), mapIntoArray(callback, array, escapedPrefix, "", function(c) {
            return c;
          })) : null != callback && (isValidElement2(callback) && (null != callback.key && (invokeCallback && invokeCallback.key === callback.key || checkKeyStringCoercion(callback.key)), escapedPrefix = cloneAndReplaceKey(
            callback,
            escapedPrefix + (null == callback.key || invokeCallback && invokeCallback.key === callback.key ? "" : ("" + callback.key).replace(
              userProvidedKeyEscapeRegex,
              "$&/"
            ) + "/") + childKey
          ), "" !== nameSoFar && null != invokeCallback && isValidElement2(invokeCallback) && null == invokeCallback.key && invokeCallback._store && !invokeCallback._store.validated && (escapedPrefix._store.validated = 2), callback = escapedPrefix), array.push(callback));
          return 1;
        }
        invokeCallback = 0;
        childKey = "" === nameSoFar ? "." : nameSoFar + ":";
        if (isArrayImpl(children))
          for (var i = 0; i < children.length; i++)
            nameSoFar = children[i], type = childKey + getElementKey(nameSoFar, i), invokeCallback += mapIntoArray(
              nameSoFar,
              array,
              escapedPrefix,
              type,
              callback
            );
        else if (i = getIteratorFn(children), "function" === typeof i)
          for (i === children.entries && (didWarnAboutMaps || console.warn(
            "Using Maps as children is not supported. Use an array of keyed ReactElements instead."
          ), didWarnAboutMaps = true), children = i.call(children), i = 0; !(nameSoFar = children.next()).done; )
            nameSoFar = nameSoFar.value, type = childKey + getElementKey(nameSoFar, i++), invokeCallback += mapIntoArray(
              nameSoFar,
              array,
              escapedPrefix,
              type,
              callback
            );
        else if ("object" === type) {
          if ("function" === typeof children.then)
            return mapIntoArray(
              resolveThenable(children),
              array,
              escapedPrefix,
              nameSoFar,
              callback
            );
          array = String(children);
          throw Error(
            "Objects are not valid as a React child (found: " + ("[object Object]" === array ? "object with keys {" + Object.keys(children).join(", ") + "}" : array) + "). If you meant to render a collection of children, use an array instead."
          );
        }
        return invokeCallback;
      }
      function mapChildren(children, func, context) {
        if (null == children) return children;
        var result = [], count = 0;
        mapIntoArray(children, result, "", "", function(child) {
          return func.call(context, child, count++);
        });
        return result;
      }
      function lazyInitializer(payload) {
        if (-1 === payload._status) {
          var ioInfo = payload._ioInfo;
          null != ioInfo && (ioInfo.start = ioInfo.end = performance.now());
          ioInfo = payload._result;
          var thenable = ioInfo();
          thenable.then(
            function(moduleObject) {
              if (0 === payload._status || -1 === payload._status) {
                payload._status = 1;
                payload._result = moduleObject;
                var _ioInfo = payload._ioInfo;
                null != _ioInfo && (_ioInfo.end = performance.now());
                void 0 === thenable.status && (thenable.status = "fulfilled", thenable.value = moduleObject);
              }
            },
            function(error) {
              if (0 === payload._status || -1 === payload._status) {
                payload._status = 2;
                payload._result = error;
                var _ioInfo2 = payload._ioInfo;
                null != _ioInfo2 && (_ioInfo2.end = performance.now());
                void 0 === thenable.status && (thenable.status = "rejected", thenable.reason = error);
              }
            }
          );
          ioInfo = payload._ioInfo;
          if (null != ioInfo) {
            ioInfo.value = thenable;
            var displayName = thenable.displayName;
            "string" === typeof displayName && (ioInfo.name = displayName);
          }
          -1 === payload._status && (payload._status = 0, payload._result = thenable);
        }
        if (1 === payload._status)
          return ioInfo = payload._result, void 0 === ioInfo && console.error(
            "lazy: Expected the result of a dynamic import() call. Instead received: %s\n\nYour code should look like: \n  const MyComponent = lazy(() => import('./MyComponent'))\n\nDid you accidentally put curly braces around the import?",
            ioInfo
          ), "default" in ioInfo || console.error(
            "lazy: Expected the result of a dynamic import() call. Instead received: %s\n\nYour code should look like: \n  const MyComponent = lazy(() => import('./MyComponent'))",
            ioInfo
          ), ioInfo.default;
        throw payload._result;
      }
      function resolveDispatcher() {
        var dispatcher = ReactSharedInternals.H;
        null === dispatcher && console.error(
          "Invalid hook call. Hooks can only be called inside of the body of a function component. This could happen for one of the following reasons:\n1. You might have mismatching versions of React and the renderer (such as React DOM)\n2. You might be breaking the Rules of Hooks\n3. You might have more than one copy of React in the same app\nSee https://react.dev/link/invalid-hook-call for tips about how to debug and fix this problem."
        );
        return dispatcher;
      }
      function releaseAsyncTransition() {
        ReactSharedInternals.asyncTransitions--;
      }
      function enqueueTask(task) {
        if (null === enqueueTaskImpl)
          try {
            var requireString = ("require" + Math.random()).slice(0, 7);
            enqueueTaskImpl = (module && module[requireString]).call(
              module,
              "timers"
            ).setImmediate;
          } catch (_err) {
            enqueueTaskImpl = function(callback) {
              false === didWarnAboutMessageChannel && (didWarnAboutMessageChannel = true, "undefined" === typeof MessageChannel && console.error(
                "This browser does not have a MessageChannel implementation, so enqueuing tasks via await act(async () => ...) will fail. Please file an issue at https://github.com/facebook/react/issues if you encounter this warning."
              ));
              var channel = new MessageChannel();
              channel.port1.onmessage = callback;
              channel.port2.postMessage(void 0);
            };
          }
        return enqueueTaskImpl(task);
      }
      function aggregateErrors(errors) {
        return 1 < errors.length && "function" === typeof AggregateError ? new AggregateError(errors) : errors[0];
      }
      function popActScope(prevActQueue, prevActScopeDepth) {
        prevActScopeDepth !== actScopeDepth - 1 && console.error(
          "You seem to have overlapping act() calls, this is not supported. Be sure to await previous act() calls before making a new one. "
        );
        actScopeDepth = prevActScopeDepth;
      }
      function recursivelyFlushAsyncActWork(returnValue, resolve, reject) {
        var queue = ReactSharedInternals.actQueue;
        if (null !== queue)
          if (0 !== queue.length)
            try {
              flushActQueue(queue);
              enqueueTask(function() {
                return recursivelyFlushAsyncActWork(returnValue, resolve, reject);
              });
              return;
            } catch (error) {
              ReactSharedInternals.thrownErrors.push(error);
            }
          else ReactSharedInternals.actQueue = null;
        0 < ReactSharedInternals.thrownErrors.length ? (queue = aggregateErrors(ReactSharedInternals.thrownErrors), ReactSharedInternals.thrownErrors.length = 0, reject(queue)) : resolve(returnValue);
      }
      function flushActQueue(queue) {
        if (!isFlushing) {
          isFlushing = true;
          var i = 0;
          try {
            for (; i < queue.length; i++) {
              var callback = queue[i];
              do {
                ReactSharedInternals.didUsePromise = false;
                var continuation = callback(false);
                if (null !== continuation) {
                  if (ReactSharedInternals.didUsePromise) {
                    queue[i] = callback;
                    queue.splice(0, i);
                    return;
                  }
                  callback = continuation;
                } else break;
              } while (1);
            }
            queue.length = 0;
          } catch (error) {
            queue.splice(0, i + 1), ReactSharedInternals.thrownErrors.push(error);
          } finally {
            isFlushing = false;
          }
        }
      }
      "undefined" !== typeof __REACT_DEVTOOLS_GLOBAL_HOOK__ && "function" === typeof __REACT_DEVTOOLS_GLOBAL_HOOK__.registerInternalModuleStart && __REACT_DEVTOOLS_GLOBAL_HOOK__.registerInternalModuleStart(Error());
      var REACT_ELEMENT_TYPE = Symbol.for("react.transitional.element"), REACT_PORTAL_TYPE = Symbol.for("react.portal"), REACT_FRAGMENT_TYPE = Symbol.for("react.fragment"), REACT_STRICT_MODE_TYPE = Symbol.for("react.strict_mode"), REACT_PROFILER_TYPE = Symbol.for("react.profiler"), REACT_CONSUMER_TYPE = Symbol.for("react.consumer"), REACT_CONTEXT_TYPE = Symbol.for("react.context"), REACT_FORWARD_REF_TYPE = Symbol.for("react.forward_ref"), REACT_SUSPENSE_TYPE = Symbol.for("react.suspense"), REACT_SUSPENSE_LIST_TYPE = Symbol.for("react.suspense_list"), REACT_MEMO_TYPE = Symbol.for("react.memo"), REACT_LAZY_TYPE = Symbol.for("react.lazy"), REACT_ACTIVITY_TYPE = Symbol.for("react.activity"), MAYBE_ITERATOR_SYMBOL = Symbol.iterator, didWarnStateUpdateForUnmountedComponent = {}, ReactNoopUpdateQueue = {
        isMounted: function() {
          return false;
        },
        enqueueForceUpdate: function(publicInstance) {
          warnNoop(publicInstance, "forceUpdate");
        },
        enqueueReplaceState: function(publicInstance) {
          warnNoop(publicInstance, "replaceState");
        },
        enqueueSetState: function(publicInstance) {
          warnNoop(publicInstance, "setState");
        }
      }, assign = Object.assign, emptyObject = {};
      Object.freeze(emptyObject);
      Component.prototype.isReactComponent = {};
      Component.prototype.setState = function(partialState, callback) {
        if ("object" !== typeof partialState && "function" !== typeof partialState && null != partialState)
          throw Error(
            "takes an object of state variables to update or a function which returns an object of state variables."
          );
        this.updater.enqueueSetState(this, partialState, callback, "setState");
      };
      Component.prototype.forceUpdate = function(callback) {
        this.updater.enqueueForceUpdate(this, callback, "forceUpdate");
      };
      var deprecatedAPIs = {
        isMounted: [
          "isMounted",
          "Instead, make sure to clean up subscriptions and pending requests in componentWillUnmount to prevent memory leaks."
        ],
        replaceState: [
          "replaceState",
          "Refactor your code to use setState instead (see https://github.com/facebook/react/issues/3236)."
        ]
      };
      for (fnName in deprecatedAPIs)
        deprecatedAPIs.hasOwnProperty(fnName) && defineDeprecationWarning(fnName, deprecatedAPIs[fnName]);
      ComponentDummy.prototype = Component.prototype;
      deprecatedAPIs = PureComponent.prototype = new ComponentDummy();
      deprecatedAPIs.constructor = PureComponent;
      assign(deprecatedAPIs, Component.prototype);
      deprecatedAPIs.isPureReactComponent = true;
      var isArrayImpl = Array.isArray, REACT_CLIENT_REFERENCE = Symbol.for("react.client.reference"), ReactSharedInternals = {
        H: null,
        A: null,
        T: null,
        S: null,
        actQueue: null,
        asyncTransitions: 0,
        isBatchingLegacy: false,
        didScheduleLegacyUpdate: false,
        didUsePromise: false,
        thrownErrors: [],
        getCurrentStack: null,
        recentlyCreatedOwnerStacks: 0
      }, hasOwnProperty = Object.prototype.hasOwnProperty, createTask = console.createTask ? console.createTask : function() {
        return null;
      };
      deprecatedAPIs = {
        react_stack_bottom_frame: function(callStackForError) {
          return callStackForError();
        }
      };
      var specialPropKeyWarningShown, didWarnAboutOldJSXRuntime;
      var didWarnAboutElementRef = {};
      var unknownOwnerDebugStack = deprecatedAPIs.react_stack_bottom_frame.bind(
        deprecatedAPIs,
        UnknownOwner
      )();
      var unknownOwnerDebugTask = createTask(getTaskName(UnknownOwner));
      var didWarnAboutMaps = false, userProvidedKeyEscapeRegex = /\/+/g, reportGlobalError = "function" === typeof reportError ? reportError : function(error) {
        if ("object" === typeof window && "function" === typeof window.ErrorEvent) {
          var event = new window.ErrorEvent("error", {
            bubbles: true,
            cancelable: true,
            message: "object" === typeof error && null !== error && "string" === typeof error.message ? String(error.message) : String(error),
            error
          });
          if (!window.dispatchEvent(event)) return;
        } else if ("object" === typeof process && "function" === typeof process.emit) {
          process.emit("uncaughtException", error);
          return;
        }
        console.error(error);
      }, didWarnAboutMessageChannel = false, enqueueTaskImpl = null, actScopeDepth = 0, didWarnNoAwaitAct = false, isFlushing = false, queueSeveralMicrotasks = "function" === typeof queueMicrotask ? function(callback) {
        queueMicrotask(function() {
          return queueMicrotask(callback);
        });
      } : enqueueTask;
      deprecatedAPIs = Object.freeze({
        __proto__: null,
        c: function(size) {
          return resolveDispatcher().useMemoCache(size);
        }
      });
      var fnName = {
        map: mapChildren,
        forEach: function(children, forEachFunc, forEachContext) {
          mapChildren(
            children,
            function() {
              forEachFunc.apply(this, arguments);
            },
            forEachContext
          );
        },
        count: function(children) {
          var n = 0;
          mapChildren(children, function() {
            n++;
          });
          return n;
        },
        toArray: function(children) {
          return mapChildren(children, function(child) {
            return child;
          }) || [];
        },
        only: function(children) {
          if (!isValidElement2(children))
            throw Error(
              "React.Children.only expected to receive a single React element child."
            );
          return children;
        }
      };
      exports.Activity = REACT_ACTIVITY_TYPE;
      exports.Children = fnName;
      exports.Component = Component;
      exports.Fragment = REACT_FRAGMENT_TYPE;
      exports.Profiler = REACT_PROFILER_TYPE;
      exports.PureComponent = PureComponent;
      exports.StrictMode = REACT_STRICT_MODE_TYPE;
      exports.Suspense = REACT_SUSPENSE_TYPE;
      exports.__CLIENT_INTERNALS_DO_NOT_USE_OR_WARN_USERS_THEY_CANNOT_UPGRADE = ReactSharedInternals;
      exports.__COMPILER_RUNTIME = deprecatedAPIs;
      exports.act = function(callback) {
        var prevActQueue = ReactSharedInternals.actQueue, prevActScopeDepth = actScopeDepth;
        actScopeDepth++;
        var queue = ReactSharedInternals.actQueue = null !== prevActQueue ? prevActQueue : [], didAwaitActCall = false;
        try {
          var result = callback();
        } catch (error) {
          ReactSharedInternals.thrownErrors.push(error);
        }
        if (0 < ReactSharedInternals.thrownErrors.length)
          throw popActScope(prevActQueue, prevActScopeDepth), callback = aggregateErrors(ReactSharedInternals.thrownErrors), ReactSharedInternals.thrownErrors.length = 0, callback;
        if (null !== result && "object" === typeof result && "function" === typeof result.then) {
          var thenable = result;
          queueSeveralMicrotasks(function() {
            didAwaitActCall || didWarnNoAwaitAct || (didWarnNoAwaitAct = true, console.error(
              "You called act(async () => ...) without await. This could lead to unexpected testing behaviour, interleaving multiple act calls and mixing their scopes. You should - await act(async () => ...);"
            ));
          });
          return {
            then: function(resolve, reject) {
              didAwaitActCall = true;
              thenable.then(
                function(returnValue) {
                  popActScope(prevActQueue, prevActScopeDepth);
                  if (0 === prevActScopeDepth) {
                    try {
                      flushActQueue(queue), enqueueTask(function() {
                        return recursivelyFlushAsyncActWork(
                          returnValue,
                          resolve,
                          reject
                        );
                      });
                    } catch (error$0) {
                      ReactSharedInternals.thrownErrors.push(error$0);
                    }
                    if (0 < ReactSharedInternals.thrownErrors.length) {
                      var _thrownError = aggregateErrors(
                        ReactSharedInternals.thrownErrors
                      );
                      ReactSharedInternals.thrownErrors.length = 0;
                      reject(_thrownError);
                    }
                  } else resolve(returnValue);
                },
                function(error) {
                  popActScope(prevActQueue, prevActScopeDepth);
                  0 < ReactSharedInternals.thrownErrors.length ? (error = aggregateErrors(
                    ReactSharedInternals.thrownErrors
                  ), ReactSharedInternals.thrownErrors.length = 0, reject(error)) : reject(error);
                }
              );
            }
          };
        }
        var returnValue$jscomp$0 = result;
        popActScope(prevActQueue, prevActScopeDepth);
        0 === prevActScopeDepth && (flushActQueue(queue), 0 !== queue.length && queueSeveralMicrotasks(function() {
          didAwaitActCall || didWarnNoAwaitAct || (didWarnNoAwaitAct = true, console.error(
            "A component suspended inside an `act` scope, but the `act` call was not awaited. When testing React components that depend on asynchronous data, you must await the result:\n\nawait act(() => ...)"
          ));
        }), ReactSharedInternals.actQueue = null);
        if (0 < ReactSharedInternals.thrownErrors.length)
          throw callback = aggregateErrors(ReactSharedInternals.thrownErrors), ReactSharedInternals.thrownErrors.length = 0, callback;
        return {
          then: function(resolve, reject) {
            didAwaitActCall = true;
            0 === prevActScopeDepth ? (ReactSharedInternals.actQueue = queue, enqueueTask(function() {
              return recursivelyFlushAsyncActWork(
                returnValue$jscomp$0,
                resolve,
                reject
              );
            })) : resolve(returnValue$jscomp$0);
          }
        };
      };
      exports.cache = function(fn) {
        return function() {
          return fn.apply(null, arguments);
        };
      };
      exports.cacheSignal = function() {
        return null;
      };
      exports.captureOwnerStack = function() {
        var getCurrentStack = ReactSharedInternals.getCurrentStack;
        return null === getCurrentStack ? null : getCurrentStack();
      };
      exports.cloneElement = function(element, config, children) {
        if (null === element || void 0 === element)
          throw Error(
            "The argument must be a React element, but you passed " + element + "."
          );
        var props = assign({}, element.props), key = element.key, owner = element._owner;
        if (null != config) {
          var JSCompiler_inline_result;
          a: {
            if (hasOwnProperty.call(config, "ref") && (JSCompiler_inline_result = Object.getOwnPropertyDescriptor(
              config,
              "ref"
            ).get) && JSCompiler_inline_result.isReactWarning) {
              JSCompiler_inline_result = false;
              break a;
            }
            JSCompiler_inline_result = void 0 !== config.ref;
          }
          JSCompiler_inline_result && (owner = getOwner());
          hasValidKey(config) && (checkKeyStringCoercion(config.key), key = "" + config.key);
          for (propName in config)
            !hasOwnProperty.call(config, propName) || "key" === propName || "__self" === propName || "__source" === propName || "ref" === propName && void 0 === config.ref || (props[propName] = config[propName]);
        }
        var propName = arguments.length - 2;
        if (1 === propName) props.children = children;
        else if (1 < propName) {
          JSCompiler_inline_result = Array(propName);
          for (var i = 0; i < propName; i++)
            JSCompiler_inline_result[i] = arguments[i + 2];
          props.children = JSCompiler_inline_result;
        }
        props = ReactElement(
          element.type,
          key,
          props,
          owner,
          element._debugStack,
          element._debugTask
        );
        for (key = 2; key < arguments.length; key++)
          validateChildKeys(arguments[key]);
        return props;
      };
      exports.createContext = function(defaultValue) {
        defaultValue = {
          $$typeof: REACT_CONTEXT_TYPE,
          _currentValue: defaultValue,
          _currentValue2: defaultValue,
          _threadCount: 0,
          Provider: null,
          Consumer: null
        };
        defaultValue.Provider = defaultValue;
        defaultValue.Consumer = {
          $$typeof: REACT_CONSUMER_TYPE,
          _context: defaultValue
        };
        defaultValue._currentRenderer = null;
        defaultValue._currentRenderer2 = null;
        return defaultValue;
      };
      exports.createElement = function(type, config, children) {
        for (var i = 2; i < arguments.length; i++)
          validateChildKeys(arguments[i]);
        i = {};
        var key = null;
        if (null != config)
          for (propName in didWarnAboutOldJSXRuntime || !("__self" in config) || "key" in config || (didWarnAboutOldJSXRuntime = true, console.warn(
            "Your app (or one of its dependencies) is using an outdated JSX transform. Update to the modern JSX transform for faster performance: https://react.dev/link/new-jsx-transform"
          )), hasValidKey(config) && (checkKeyStringCoercion(config.key), key = "" + config.key), config)
            hasOwnProperty.call(config, propName) && "key" !== propName && "__self" !== propName && "__source" !== propName && (i[propName] = config[propName]);
        var childrenLength = arguments.length - 2;
        if (1 === childrenLength) i.children = children;
        else if (1 < childrenLength) {
          for (var childArray = Array(childrenLength), _i = 0; _i < childrenLength; _i++)
            childArray[_i] = arguments[_i + 2];
          Object.freeze && Object.freeze(childArray);
          i.children = childArray;
        }
        if (type && type.defaultProps)
          for (propName in childrenLength = type.defaultProps, childrenLength)
            void 0 === i[propName] && (i[propName] = childrenLength[propName]);
        key && defineKeyPropWarningGetter(
          i,
          "function" === typeof type ? type.displayName || type.name || "Unknown" : type
        );
        var propName = 1e4 > ReactSharedInternals.recentlyCreatedOwnerStacks++;
        return ReactElement(
          type,
          key,
          i,
          getOwner(),
          propName ? Error("react-stack-top-frame") : unknownOwnerDebugStack,
          propName ? createTask(getTaskName(type)) : unknownOwnerDebugTask
        );
      };
      exports.createRef = function() {
        var refObject = { current: null };
        Object.seal(refObject);
        return refObject;
      };
      exports.forwardRef = function(render) {
        null != render && render.$$typeof === REACT_MEMO_TYPE ? console.error(
          "forwardRef requires a render function but received a `memo` component. Instead of forwardRef(memo(...)), use memo(forwardRef(...))."
        ) : "function" !== typeof render ? console.error(
          "forwardRef requires a render function but was given %s.",
          null === render ? "null" : typeof render
        ) : 0 !== render.length && 2 !== render.length && console.error(
          "forwardRef render functions accept exactly two parameters: props and ref. %s",
          1 === render.length ? "Did you forget to use the ref parameter?" : "Any additional parameter will be undefined."
        );
        null != render && null != render.defaultProps && console.error(
          "forwardRef render functions do not support defaultProps. Did you accidentally pass a React component?"
        );
        var elementType = { $$typeof: REACT_FORWARD_REF_TYPE, render }, ownName;
        Object.defineProperty(elementType, "displayName", {
          enumerable: false,
          configurable: true,
          get: function() {
            return ownName;
          },
          set: function(name) {
            ownName = name;
            render.name || render.displayName || (Object.defineProperty(render, "name", { value: name }), render.displayName = name);
          }
        });
        return elementType;
      };
      exports.isValidElement = isValidElement2;
      exports.lazy = function(ctor) {
        ctor = { _status: -1, _result: ctor };
        var lazyType = {
          $$typeof: REACT_LAZY_TYPE,
          _payload: ctor,
          _init: lazyInitializer
        }, ioInfo = {
          name: "lazy",
          start: -1,
          end: -1,
          value: null,
          owner: null,
          debugStack: Error("react-stack-top-frame"),
          debugTask: console.createTask ? console.createTask("lazy()") : null
        };
        ctor._ioInfo = ioInfo;
        lazyType._debugInfo = [{ awaited: ioInfo }];
        return lazyType;
      };
      exports.memo = function(type, compare) {
        null == type && console.error(
          "memo: The first argument must be a component. Instead received: %s",
          null === type ? "null" : typeof type
        );
        compare = {
          $$typeof: REACT_MEMO_TYPE,
          type,
          compare: void 0 === compare ? null : compare
        };
        var ownName;
        Object.defineProperty(compare, "displayName", {
          enumerable: false,
          configurable: true,
          get: function() {
            return ownName;
          },
          set: function(name) {
            ownName = name;
            type.name || type.displayName || (Object.defineProperty(type, "name", { value: name }), type.displayName = name);
          }
        });
        return compare;
      };
      exports.startTransition = function(scope) {
        var prevTransition = ReactSharedInternals.T, currentTransition = {};
        currentTransition._updatedFibers = /* @__PURE__ */ new Set();
        ReactSharedInternals.T = currentTransition;
        try {
          var returnValue = scope(), onStartTransitionFinish = ReactSharedInternals.S;
          null !== onStartTransitionFinish && onStartTransitionFinish(currentTransition, returnValue);
          "object" === typeof returnValue && null !== returnValue && "function" === typeof returnValue.then && (ReactSharedInternals.asyncTransitions++, returnValue.then(releaseAsyncTransition, releaseAsyncTransition), returnValue.then(noop2, reportGlobalError));
        } catch (error) {
          reportGlobalError(error);
        } finally {
          null === prevTransition && currentTransition._updatedFibers && (scope = currentTransition._updatedFibers.size, currentTransition._updatedFibers.clear(), 10 < scope && console.warn(
            "Detected a large number of updates inside startTransition. If this is due to a subscription please re-write it to use React provided hooks. Otherwise concurrent mode guarantees are off the table."
          )), null !== prevTransition && null !== currentTransition.types && (null !== prevTransition.types && prevTransition.types !== currentTransition.types && console.error(
            "We expected inner Transitions to have transferred the outer types set and that you cannot add to the outer Transition while inside the inner.This is a bug in React."
          ), prevTransition.types = currentTransition.types), ReactSharedInternals.T = prevTransition;
        }
      };
      exports.unstable_useCacheRefresh = function() {
        return resolveDispatcher().useCacheRefresh();
      };
      exports.use = function(usable) {
        return resolveDispatcher().use(usable);
      };
      exports.useActionState = function(action, initialState, permalink) {
        return resolveDispatcher().useActionState(
          action,
          initialState,
          permalink
        );
      };
      exports.useCallback = function(callback, deps) {
        return resolveDispatcher().useCallback(callback, deps);
      };
      exports.useContext = function(Context) {
        var dispatcher = resolveDispatcher();
        Context.$$typeof === REACT_CONSUMER_TYPE && console.error(
          "Calling useContext(Context.Consumer) is not supported and will cause bugs. Did you mean to call useContext(Context) instead?"
        );
        return dispatcher.useContext(Context);
      };
      exports.useDebugValue = function(value, formatterFn) {
        return resolveDispatcher().useDebugValue(value, formatterFn);
      };
      exports.useDeferredValue = function(value, initialValue) {
        return resolveDispatcher().useDeferredValue(value, initialValue);
      };
      exports.useEffect = function(create2, deps) {
        null == create2 && console.warn(
          "React Hook useEffect requires an effect callback. Did you forget to pass a callback to the hook?"
        );
        return resolveDispatcher().useEffect(create2, deps);
      };
      exports.useEffectEvent = function(callback) {
        return resolveDispatcher().useEffectEvent(callback);
      };
      exports.useId = function() {
        return resolveDispatcher().useId();
      };
      exports.useImperativeHandle = function(ref, create2, deps) {
        return resolveDispatcher().useImperativeHandle(ref, create2, deps);
      };
      exports.useInsertionEffect = function(create2, deps) {
        null == create2 && console.warn(
          "React Hook useInsertionEffect requires an effect callback. Did you forget to pass a callback to the hook?"
        );
        return resolveDispatcher().useInsertionEffect(create2, deps);
      };
      exports.useLayoutEffect = function(create2, deps) {
        null == create2 && console.warn(
          "React Hook useLayoutEffect requires an effect callback. Did you forget to pass a callback to the hook?"
        );
        return resolveDispatcher().useLayoutEffect(create2, deps);
      };
      exports.useMemo = function(create2, deps) {
        return resolveDispatcher().useMemo(create2, deps);
      };
      exports.useOptimistic = function(passthrough, reducer) {
        return resolveDispatcher().useOptimistic(passthrough, reducer);
      };
      exports.useReducer = function(reducer, initialArg, init2) {
        return resolveDispatcher().useReducer(reducer, initialArg, init2);
      };
      exports.useRef = function(initialValue) {
        return resolveDispatcher().useRef(initialValue);
      };
      exports.useState = function(initialState) {
        return resolveDispatcher().useState(initialState);
      };
      exports.useSyncExternalStore = function(subscribe, getSnapshot, getServerSnapshot) {
        return resolveDispatcher().useSyncExternalStore(
          subscribe,
          getSnapshot,
          getServerSnapshot
        );
      };
      exports.useTransition = function() {
        return resolveDispatcher().useTransition();
      };
      exports.version = "19.2.7";
      "undefined" !== typeof __REACT_DEVTOOLS_GLOBAL_HOOK__ && "function" === typeof __REACT_DEVTOOLS_GLOBAL_HOOK__.registerInternalModuleStop && __REACT_DEVTOOLS_GLOBAL_HOOK__.registerInternalModuleStop(Error());
    }();
  }
});

// node_modules/react/index.js
var require_react = __commonJS({
  "node_modules/react/index.js"(exports, module) {
    "use strict";
    if (process.env.NODE_ENV === "production") {
      module.exports = require_react_production();
    } else {
      module.exports = require_react_development();
    }
  }
});

// node_modules/void-elements/index.js
var require_void_elements = __commonJS({
  "node_modules/void-elements/index.js"(exports, module) {
    module.exports = {
      "area": true,
      "base": true,
      "br": true,
      "col": true,
      "embed": true,
      "hr": true,
      "img": true,
      "input": true,
      "link": true,
      "meta": true,
      "param": true,
      "source": true,
      "track": true,
      "wbr": true
    };
  }
});

// node_modules/html-parse-stringify/dist/html-parse-stringify.js
var require_html_parse_stringify = __commonJS({
  "node_modules/html-parse-stringify/dist/html-parse-stringify.js"(exports, module) {
    var e;
    var t2 = (e = require_void_elements()) && "object" == typeof e && "default" in e ? e.default : e;
    var n = /\s([^'"/\s><]+?)[\s/>]|([^\s=]+)=\s?(".*?"|'.*?')/g;
    function r(e2) {
      var r2 = { type: "tag", name: "", voidElement: false, attrs: {}, children: [] }, i2 = e2.match(/<\/?([^\s]+?)[/\s>]/);
      if (i2 && (r2.name = i2[1], (t2[i2[1]] || "/" === e2.charAt(e2.length - 2)) && (r2.voidElement = true), r2.name.startsWith("!--"))) {
        var s2 = e2.indexOf("-->");
        return { type: "comment", comment: -1 !== s2 ? e2.slice(4, s2) : "" };
      }
      for (var c2 = new RegExp(n), a2 = null; null !== (a2 = c2.exec(e2)); ) if (a2[0].trim()) if (a2[1]) {
        var o = a2[1].trim(), u = [o, ""];
        o.indexOf("=") > -1 && (u = o.split("=")), r2.attrs[u[0]] = u[1], c2.lastIndex--;
      } else a2[2] && (r2.attrs[a2[2]] = a2[3].trim().substring(1, a2[3].length - 1));
      return r2;
    }
    var i = /<[a-zA-Z0-9\-\!\/](?:"[^"]*"|'[^']*'|[^'">])*>/g;
    var s = /^\s*$/;
    var c = /* @__PURE__ */ Object.create(null);
    function a(e2, t3) {
      switch (t3.type) {
        case "text":
          return e2 + t3.content;
        case "tag":
          return e2 += "<" + t3.name + (t3.attrs ? function(e3) {
            var t4 = [];
            for (var n2 in e3) t4.push(n2 + '="' + e3[n2] + '"');
            return t4.length ? " " + t4.join(" ") : "";
          }(t3.attrs) : "") + (t3.voidElement ? "/>" : ">"), t3.voidElement ? e2 : e2 + t3.children.reduce(a, "") + "</" + t3.name + ">";
        case "comment":
          return e2 + "<!--" + t3.comment + "-->";
      }
    }
    module.exports = { parse: function(e2, t3) {
      t3 || (t3 = {}), t3.components || (t3.components = c);
      var n2, a2 = [], o = [], u = -1, l = false;
      if (0 !== e2.indexOf("<")) {
        var m = e2.indexOf("<");
        a2.push({ type: "text", content: -1 === m ? e2 : e2.substring(0, m) });
      }
      return e2.replace(i, function(i2, c2) {
        if (l) {
          if (i2 !== "</" + n2.name + ">") return;
          l = false;
        }
        var m2, d = "/" !== i2.charAt(1), f = i2.startsWith("<!--"), h = c2 + i2.length, p = e2.charAt(h);
        if (f) {
          var v = r(i2);
          return u < 0 ? (a2.push(v), a2) : ((m2 = o[u]).children.push(v), a2);
        }
        if (d && (u++, "tag" === (n2 = r(i2)).type && t3.components[n2.name] && (n2.type = "component", l = true), n2.voidElement || l || !p || "<" === p || n2.children.push({ type: "text", content: e2.slice(h, e2.indexOf("<", h)) }), 0 === u && a2.push(n2), (m2 = o[u - 1]) && m2.children.push(n2), o[u] = n2), (!d || n2.voidElement) && (u > -1 && (n2.voidElement || n2.name === i2.slice(2, -1)) && (u--, n2 = -1 === u ? a2 : o[u]), !l && "<" !== p && p)) {
          m2 = -1 === u ? a2 : o[u].children;
          var x = e2.indexOf("<", h), g2 = e2.slice(h, -1 === x ? void 0 : x);
          s.test(g2) && (g2 = " "), (x > -1 && u + m2.length >= 0 || " " !== g2) && m2.push({ type: "text", content: g2 });
        }
      }), a2;
    }, stringify: function(e2) {
      return e2.reduce(function(e3, t3) {
        return e3 + a("", t3);
      }, "");
    } };
  }
});

// node_modules/use-sync-external-store/cjs/use-sync-external-store-shim.production.js
var require_use_sync_external_store_shim_production = __commonJS({
  "node_modules/use-sync-external-store/cjs/use-sync-external-store-shim.production.js"(exports) {
    "use strict";
    var React4 = require_react();
    function is(x, y) {
      return x === y && (0 !== x || 1 / x === 1 / y) || x !== x && y !== y;
    }
    var objectIs = "function" === typeof Object.is ? Object.is : is;
    var useState2 = React4.useState;
    var useEffect2 = React4.useEffect;
    var useLayoutEffect = React4.useLayoutEffect;
    var useDebugValue = React4.useDebugValue;
    function useSyncExternalStore$2(subscribe, getSnapshot) {
      var value = getSnapshot(), _useState = useState2({ inst: { value, getSnapshot } }), inst = _useState[0].inst, forceUpdate = _useState[1];
      useLayoutEffect(
        function() {
          inst.value = value;
          inst.getSnapshot = getSnapshot;
          checkIfSnapshotChanged(inst) && forceUpdate({ inst });
        },
        [subscribe, value, getSnapshot]
      );
      useEffect2(
        function() {
          checkIfSnapshotChanged(inst) && forceUpdate({ inst });
          return subscribe(function() {
            checkIfSnapshotChanged(inst) && forceUpdate({ inst });
          });
        },
        [subscribe]
      );
      useDebugValue(value);
      return value;
    }
    function checkIfSnapshotChanged(inst) {
      var latestGetSnapshot = inst.getSnapshot;
      inst = inst.value;
      try {
        var nextValue = latestGetSnapshot();
        return !objectIs(inst, nextValue);
      } catch (error) {
        return true;
      }
    }
    function useSyncExternalStore$1(subscribe, getSnapshot) {
      return getSnapshot();
    }
    var shim = "undefined" === typeof window || "undefined" === typeof window.document || "undefined" === typeof window.document.createElement ? useSyncExternalStore$1 : useSyncExternalStore$2;
    exports.useSyncExternalStore = void 0 !== React4.useSyncExternalStore ? React4.useSyncExternalStore : shim;
  }
});

// node_modules/use-sync-external-store/cjs/use-sync-external-store-shim.development.js
var require_use_sync_external_store_shim_development = __commonJS({
  "node_modules/use-sync-external-store/cjs/use-sync-external-store-shim.development.js"(exports) {
    "use strict";
    "production" !== process.env.NODE_ENV && function() {
      function is(x, y) {
        return x === y && (0 !== x || 1 / x === 1 / y) || x !== x && y !== y;
      }
      function useSyncExternalStore$2(subscribe, getSnapshot) {
        didWarnOld18Alpha || void 0 === React4.startTransition || (didWarnOld18Alpha = true, console.error(
          "You are using an outdated, pre-release alpha of React 18 that does not support useSyncExternalStore. The use-sync-external-store shim will not work correctly. Upgrade to a newer pre-release."
        ));
        var value = getSnapshot();
        if (!didWarnUncachedGetSnapshot) {
          var cachedValue = getSnapshot();
          objectIs(value, cachedValue) || (console.error(
            "The result of getSnapshot should be cached to avoid an infinite loop"
          ), didWarnUncachedGetSnapshot = true);
        }
        cachedValue = useState2({
          inst: { value, getSnapshot }
        });
        var inst = cachedValue[0].inst, forceUpdate = cachedValue[1];
        useLayoutEffect(
          function() {
            inst.value = value;
            inst.getSnapshot = getSnapshot;
            checkIfSnapshotChanged(inst) && forceUpdate({ inst });
          },
          [subscribe, value, getSnapshot]
        );
        useEffect2(
          function() {
            checkIfSnapshotChanged(inst) && forceUpdate({ inst });
            return subscribe(function() {
              checkIfSnapshotChanged(inst) && forceUpdate({ inst });
            });
          },
          [subscribe]
        );
        useDebugValue(value);
        return value;
      }
      function checkIfSnapshotChanged(inst) {
        var latestGetSnapshot = inst.getSnapshot;
        inst = inst.value;
        try {
          var nextValue = latestGetSnapshot();
          return !objectIs(inst, nextValue);
        } catch (error) {
          return true;
        }
      }
      function useSyncExternalStore$1(subscribe, getSnapshot) {
        return getSnapshot();
      }
      "undefined" !== typeof __REACT_DEVTOOLS_GLOBAL_HOOK__ && "function" === typeof __REACT_DEVTOOLS_GLOBAL_HOOK__.registerInternalModuleStart && __REACT_DEVTOOLS_GLOBAL_HOOK__.registerInternalModuleStart(Error());
      var React4 = require_react(), objectIs = "function" === typeof Object.is ? Object.is : is, useState2 = React4.useState, useEffect2 = React4.useEffect, useLayoutEffect = React4.useLayoutEffect, useDebugValue = React4.useDebugValue, didWarnOld18Alpha = false, didWarnUncachedGetSnapshot = false, shim = "undefined" === typeof window || "undefined" === typeof window.document || "undefined" === typeof window.document.createElement ? useSyncExternalStore$1 : useSyncExternalStore$2;
      exports.useSyncExternalStore = void 0 !== React4.useSyncExternalStore ? React4.useSyncExternalStore : shim;
      "undefined" !== typeof __REACT_DEVTOOLS_GLOBAL_HOOK__ && "function" === typeof __REACT_DEVTOOLS_GLOBAL_HOOK__.registerInternalModuleStop && __REACT_DEVTOOLS_GLOBAL_HOOK__.registerInternalModuleStop(Error());
    }();
  }
});

// node_modules/use-sync-external-store/shim/index.js
var require_shim = __commonJS({
  "node_modules/use-sync-external-store/shim/index.js"(exports, module) {
    "use strict";
    if (process.env.NODE_ENV === "production") {
      module.exports = require_use_sync_external_store_shim_production();
    } else {
      module.exports = require_use_sync_external_store_shim_development();
    }
  }
});

// scripts/diagramCheckRegression.ts
import { existsSync, readdirSync, readFileSync } from "node:fs";
import path2 from "node:path";

// node_modules/i18next/dist/esm/i18next.js
var isString = (obj) => typeof obj === "string";
var defer = () => {
  let res;
  let rej;
  const promise = new Promise((resolve, reject) => {
    res = resolve;
    rej = reject;
  });
  promise.resolve = res;
  promise.reject = rej;
  return promise;
};
var makeString = (object) => {
  if (object == null) return "";
  return String(object);
};
var copy = (a, s, t2) => {
  a.forEach((m) => {
    if (s[m]) t2[m] = s[m];
  });
};
var lastOfPathSeparatorRegExp = /###/g;
var cleanKey = (key) => key && key.includes("###") ? key.replace(lastOfPathSeparatorRegExp, ".") : key;
var canNotTraverseDeeper = (object) => !object || isString(object);
var getLastOfPath = (object, path3, Empty) => {
  const stack = !isString(path3) ? path3 : path3.split(".");
  let stackIndex = 0;
  while (stackIndex < stack.length - 1) {
    if (canNotTraverseDeeper(object)) return {};
    const key = cleanKey(stack[stackIndex]);
    if (!object[key] && Empty) object[key] = new Empty();
    if (Object.prototype.hasOwnProperty.call(object, key)) {
      object = object[key];
    } else {
      object = {};
    }
    ++stackIndex;
  }
  if (canNotTraverseDeeper(object)) return {};
  return {
    obj: object,
    k: cleanKey(stack[stackIndex])
  };
};
var setPath = (object, path3, newValue) => {
  const {
    obj,
    k
  } = getLastOfPath(object, path3, Object);
  if (obj !== void 0 || path3.length === 1) {
    obj[k] = newValue;
    return;
  }
  let e = path3[path3.length - 1];
  let p = path3.slice(0, path3.length - 1);
  let last = getLastOfPath(object, p, Object);
  while (last.obj === void 0 && p.length) {
    e = `${p[p.length - 1]}.${e}`;
    p = p.slice(0, p.length - 1);
    last = getLastOfPath(object, p, Object);
    if (last?.obj && typeof last.obj[`${last.k}.${e}`] !== "undefined") {
      last.obj = void 0;
    }
  }
  last.obj[`${last.k}.${e}`] = newValue;
};
var pushPath = (object, path3, newValue, concat) => {
  const {
    obj,
    k
  } = getLastOfPath(object, path3, Object);
  obj[k] = obj[k] || [];
  obj[k].push(newValue);
};
var getPath = (object, path3) => {
  const {
    obj,
    k
  } = getLastOfPath(object, path3);
  if (!obj) return void 0;
  if (!Object.prototype.hasOwnProperty.call(obj, k)) return void 0;
  return obj[k];
};
var getPathWithDefaults = (data, defaultData, key) => {
  const value = getPath(data, key);
  if (value !== void 0) {
    return value;
  }
  return getPath(defaultData, key);
};
var deepExtend = (target, source, overwrite) => {
  for (const prop in source) {
    if (prop !== "__proto__" && prop !== "constructor") {
      if (prop in target) {
        if (isString(target[prop]) || target[prop] instanceof String || isString(source[prop]) || source[prop] instanceof String) {
          if (overwrite) target[prop] = source[prop];
        } else {
          deepExtend(target[prop], source[prop], overwrite);
        }
      } else {
        target[prop] = source[prop];
      }
    }
  }
  return target;
};
var regexEscape = (str) => str.replace(/[\-\[\]\/\{\}\(\)\*\+\?\.\\\^\$\|]/g, "\\$&");
var _entityMap = {
  "&": "&amp;",
  "<": "&lt;",
  ">": "&gt;",
  '"': "&quot;",
  "'": "&#39;",
  "/": "&#x2F;"
};
var escape = (data) => {
  if (isString(data)) {
    return data.replace(/[&<>"'\/]/g, (s) => _entityMap[s]);
  }
  return data;
};
var RegExpCache = class {
  constructor(capacity) {
    this.capacity = capacity;
    this.regExpMap = /* @__PURE__ */ new Map();
    this.regExpQueue = [];
  }
  getRegExp(pattern) {
    const regExpFromCache = this.regExpMap.get(pattern);
    if (regExpFromCache !== void 0) {
      return regExpFromCache;
    }
    const regExpNew = new RegExp(pattern);
    if (this.regExpQueue.length === this.capacity) {
      this.regExpMap.delete(this.regExpQueue.shift());
    }
    this.regExpMap.set(pattern, regExpNew);
    this.regExpQueue.push(pattern);
    return regExpNew;
  }
};
var chars = [" ", ",", "?", "!", ";"];
var looksLikeObjectPathRegExpCache = new RegExpCache(20);
var looksLikeObjectPath = (key, nsSeparator, keySeparator) => {
  nsSeparator = nsSeparator || "";
  keySeparator = keySeparator || "";
  const possibleChars = chars.filter((c) => !nsSeparator.includes(c) && !keySeparator.includes(c));
  if (possibleChars.length === 0) return true;
  const r = looksLikeObjectPathRegExpCache.getRegExp(`(${possibleChars.map((c) => c === "?" ? "\\?" : c).join("|")})`);
  let matched = !r.test(key);
  if (!matched) {
    const ki = key.indexOf(keySeparator);
    if (ki > 0 && !r.test(key.substring(0, ki))) {
      matched = true;
    }
  }
  return matched;
};
var deepFind = (obj, path3, keySeparator = ".") => {
  if (!obj) return void 0;
  if (obj[path3]) {
    if (!Object.prototype.hasOwnProperty.call(obj, path3)) return void 0;
    return obj[path3];
  }
  const tokens = path3.split(keySeparator);
  let current = obj;
  for (let i = 0; i < tokens.length; ) {
    if (!current || typeof current !== "object") {
      return void 0;
    }
    let next;
    let nextPath = "";
    for (let j = i; j < tokens.length; ++j) {
      if (j !== i) {
        nextPath += keySeparator;
      }
      nextPath += tokens[j];
      next = current[nextPath];
      if (next !== void 0) {
        if (["string", "number", "boolean"].includes(typeof next) && j < tokens.length - 1) {
          continue;
        }
        i += j - i + 1;
        break;
      }
    }
    current = next;
  }
  return current;
};
var getCleanedCode = (code) => code?.replace(/_/g, "-");
var consoleLogger = {
  type: "logger",
  log(args) {
    this.output("log", args);
  },
  warn(args) {
    this.output("warn", args);
  },
  error(args) {
    this.output("error", args);
  },
  output(type, args) {
    console?.[type]?.apply?.(console, args);
  }
};
var Logger = class _Logger {
  constructor(concreteLogger, options = {}) {
    this.init(concreteLogger, options);
  }
  init(concreteLogger, options = {}) {
    this.prefix = options.prefix || "i18next:";
    this.logger = concreteLogger || consoleLogger;
    this.options = options;
    this.debug = options.debug;
  }
  log(...args) {
    return this.forward(args, "log", "", true);
  }
  warn(...args) {
    return this.forward(args, "warn", "", true);
  }
  error(...args) {
    return this.forward(args, "error", "");
  }
  deprecate(...args) {
    return this.forward(args, "warn", "WARNING DEPRECATED: ", true);
  }
  forward(args, lvl, prefix, debugOnly) {
    if (debugOnly && !this.debug) return null;
    args = args.map((a) => isString(a) ? a.replace(/[\r\n\x00-\x1F\x7F]/g, " ") : a);
    if (isString(args[0])) args[0] = `${prefix}${this.prefix} ${args[0]}`;
    return this.logger[lvl](args);
  }
  create(moduleName) {
    return new _Logger(this.logger, {
      ...{
        prefix: `${this.prefix}:${moduleName}:`
      },
      ...this.options
    });
  }
  clone(options) {
    options = options || this.options;
    options.prefix = options.prefix || this.prefix;
    return new _Logger(this.logger, options);
  }
};
var baseLogger = new Logger();
var EventEmitter = class {
  constructor() {
    this.observers = {};
  }
  on(events, listener) {
    events.split(" ").forEach((event) => {
      if (!this.observers[event]) this.observers[event] = /* @__PURE__ */ new Map();
      const numListeners = this.observers[event].get(listener) || 0;
      this.observers[event].set(listener, numListeners + 1);
    });
    return this;
  }
  off(event, listener) {
    if (!this.observers[event]) return;
    if (!listener) {
      delete this.observers[event];
      return;
    }
    this.observers[event].delete(listener);
  }
  once(event, listener) {
    const wrapper = (...args) => {
      listener(...args);
      this.off(event, wrapper);
    };
    this.on(event, wrapper);
    return this;
  }
  emit(event, ...args) {
    if (this.observers[event]) {
      const cloned = Array.from(this.observers[event].entries());
      cloned.forEach(([observer, numTimesAdded]) => {
        for (let i = 0; i < numTimesAdded; i++) {
          observer(...args);
        }
      });
    }
    if (this.observers["*"]) {
      const cloned = Array.from(this.observers["*"].entries());
      cloned.forEach(([observer, numTimesAdded]) => {
        for (let i = 0; i < numTimesAdded; i++) {
          observer(event, ...args);
        }
      });
    }
  }
};
var ResourceStore = class extends EventEmitter {
  constructor(data, options = {
    ns: ["translation"],
    defaultNS: "translation"
  }) {
    super();
    this.data = data || {};
    this.options = options;
    if (this.options.keySeparator === void 0) {
      this.options.keySeparator = ".";
    }
    if (this.options.ignoreJSONStructure === void 0) {
      this.options.ignoreJSONStructure = true;
    }
  }
  addNamespaces(ns) {
    if (!this.options.ns.includes(ns)) {
      this.options.ns.push(ns);
    }
  }
  removeNamespaces(ns) {
    const index = this.options.ns.indexOf(ns);
    if (index > -1) {
      this.options.ns.splice(index, 1);
    }
  }
  getResource(lng, ns, key, options = {}) {
    const keySeparator = options.keySeparator !== void 0 ? options.keySeparator : this.options.keySeparator;
    const ignoreJSONStructure = options.ignoreJSONStructure !== void 0 ? options.ignoreJSONStructure : this.options.ignoreJSONStructure;
    let path3;
    if (lng.includes(".")) {
      path3 = lng.split(".");
    } else {
      path3 = [lng, ns];
      if (key) {
        if (Array.isArray(key)) {
          path3.push(...key);
        } else if (isString(key) && keySeparator) {
          path3.push(...key.split(keySeparator));
        } else {
          path3.push(key);
        }
      }
    }
    const result = getPath(this.data, path3);
    if (!result && !ns && !key && lng.includes(".")) {
      lng = path3[0];
      ns = path3[1];
      key = path3.slice(2).join(".");
    }
    if (result || !ignoreJSONStructure || !isString(key)) return result;
    return deepFind(this.data?.[lng]?.[ns], key, keySeparator);
  }
  addResource(lng, ns, key, value, options = {
    silent: false
  }) {
    const keySeparator = options.keySeparator !== void 0 ? options.keySeparator : this.options.keySeparator;
    let path3 = [lng, ns];
    if (key) path3 = path3.concat(keySeparator ? key.split(keySeparator) : key);
    if (lng.includes(".")) {
      path3 = lng.split(".");
      value = ns;
      ns = path3[1];
    }
    this.addNamespaces(ns);
    setPath(this.data, path3, value);
    if (!options.silent) this.emit("added", lng, ns, key, value);
  }
  addResources(lng, ns, resources2, options = {
    silent: false
  }) {
    for (const m in resources2) {
      if (isString(resources2[m]) || Array.isArray(resources2[m])) this.addResource(lng, ns, m, resources2[m], {
        silent: true
      });
    }
    if (!options.silent) this.emit("added", lng, ns, resources2);
  }
  addResourceBundle(lng, ns, resources2, deep, overwrite, options = {
    silent: false,
    skipCopy: false
  }) {
    let path3 = [lng, ns];
    if (lng.includes(".")) {
      path3 = lng.split(".");
      deep = resources2;
      resources2 = ns;
      ns = path3[1];
    }
    this.addNamespaces(ns);
    let pack = getPath(this.data, path3) || {};
    if (!options.skipCopy) resources2 = JSON.parse(JSON.stringify(resources2));
    if (deep) {
      deepExtend(pack, resources2, overwrite);
    } else {
      pack = {
        ...pack,
        ...resources2
      };
    }
    setPath(this.data, path3, pack);
    if (!options.silent) this.emit("added", lng, ns, resources2);
  }
  removeResourceBundle(lng, ns) {
    if (this.hasResourceBundle(lng, ns)) {
      delete this.data[lng][ns];
    }
    this.removeNamespaces(ns);
    this.emit("removed", lng, ns);
  }
  hasResourceBundle(lng, ns) {
    return this.getResource(lng, ns) !== void 0;
  }
  getResourceBundle(lng, ns) {
    if (!ns) ns = this.options.defaultNS;
    return this.getResource(lng, ns);
  }
  getDataByLanguage(lng) {
    return this.data[lng];
  }
  hasLanguageSomeTranslations(lng) {
    const data = this.getDataByLanguage(lng);
    const n = data && Object.keys(data) || [];
    return !!n.find((v) => data[v] && Object.keys(data[v]).length > 0);
  }
  toJSON() {
    return this.data;
  }
};
var postProcessor = {
  processors: {},
  addPostProcessor(module) {
    this.processors[module.name] = module;
  },
  handle(processors, value, key, options, translator) {
    processors.forEach((processor) => {
      value = this.processors[processor]?.process(value, key, options, translator) ?? value;
    });
    return value;
  }
};
var PATH_KEY = Symbol("i18next/PATH_KEY");
function createProxy() {
  const state = [];
  const handler = /* @__PURE__ */ Object.create(null);
  let proxy;
  handler.get = (target, key) => {
    proxy?.revoke?.();
    if (key === PATH_KEY) return state;
    state.push(key);
    proxy = Proxy.revocable(target, handler);
    return proxy.proxy;
  };
  return Proxy.revocable(/* @__PURE__ */ Object.create(null), handler).proxy;
}
function keysFromSelector(selector, opts) {
  const {
    [PATH_KEY]: path3
  } = selector(createProxy());
  const keySeparator = opts?.keySeparator ?? ".";
  const nsSeparator = opts?.nsSeparator ?? ":";
  const strict = opts?.enableSelector === "strict";
  if (path3.length > 1 && nsSeparator) {
    const ns = opts?.ns;
    const nsList = strict ? Array.isArray(ns) ? ns : ns ? [ns] : null : Array.isArray(ns) ? ns : null;
    if (nsList) {
      const candidates = strict ? nsList : nsList.length > 1 ? nsList.slice(1) : [];
      if (candidates.includes(path3[0])) {
        return `${path3[0]}${nsSeparator}${path3.slice(1).join(keySeparator)}`;
      }
    }
  }
  return path3.join(keySeparator);
}
var shouldHandleAsObject = (res) => !isString(res) && typeof res !== "boolean" && typeof res !== "number";
var Translator = class _Translator extends EventEmitter {
  constructor(services, options = {}) {
    super();
    copy(["resourceStore", "languageUtils", "pluralResolver", "interpolator", "backendConnector", "i18nFormat", "utils"], services, this);
    this.options = options;
    if (this.options.keySeparator === void 0) {
      this.options.keySeparator = ".";
    }
    this.logger = baseLogger.create("translator");
    this.checkedLoadedFor = {};
  }
  changeLanguage(lng) {
    if (lng) this.language = lng;
  }
  exists(key, o = {
    interpolation: {}
  }) {
    const opt = {
      ...o
    };
    if (key == null) return false;
    const resolved = this.resolve(key, opt);
    if (resolved?.res === void 0) return false;
    const isObject2 = shouldHandleAsObject(resolved.res);
    if (opt.returnObjects === false && isObject2) {
      return false;
    }
    return true;
  }
  extractFromKey(key, opt) {
    let nsSeparator = opt.nsSeparator !== void 0 ? opt.nsSeparator : this.options.nsSeparator;
    if (nsSeparator === void 0) nsSeparator = ":";
    const keySeparator = opt.keySeparator !== void 0 ? opt.keySeparator : this.options.keySeparator;
    let namespaces = opt.ns || this.options.defaultNS || [];
    const wouldCheckForNsInKey = nsSeparator && key.includes(nsSeparator);
    const seemsNaturalLanguage = !this.options.userDefinedKeySeparator && !opt.keySeparator && !this.options.userDefinedNsSeparator && !opt.nsSeparator && !looksLikeObjectPath(key, nsSeparator, keySeparator);
    if (wouldCheckForNsInKey && !seemsNaturalLanguage) {
      const m = key.match(this.interpolator.nestingRegexp);
      if (m && m.length > 0) {
        return {
          key,
          namespaces: isString(namespaces) ? [namespaces] : namespaces
        };
      }
      const parts = key.split(nsSeparator);
      if (nsSeparator !== keySeparator || nsSeparator === keySeparator && this.options.ns.includes(parts[0])) namespaces = parts.shift();
      key = parts.join(keySeparator);
    }
    return {
      key,
      namespaces: isString(namespaces) ? [namespaces] : namespaces
    };
  }
  translate(keys, o, lastKey) {
    let opt = typeof o === "object" ? {
      ...o
    } : o;
    if (typeof opt !== "object" && this.options.overloadTranslationOptionHandler) {
      opt = this.options.overloadTranslationOptionHandler(arguments);
    }
    if (typeof opt === "object") opt = {
      ...opt
    };
    if (!opt) opt = {};
    if (keys == null) return "";
    if (typeof keys === "function") keys = keysFromSelector(keys, {
      ...this.options,
      ...opt
    });
    if (!Array.isArray(keys)) keys = [String(keys)];
    keys = keys.map((k) => typeof k === "function" ? keysFromSelector(k, {
      ...this.options,
      ...opt
    }) : String(k));
    const returnDetails = opt.returnDetails !== void 0 ? opt.returnDetails : this.options.returnDetails;
    const keySeparator = opt.keySeparator !== void 0 ? opt.keySeparator : this.options.keySeparator;
    const {
      key,
      namespaces
    } = this.extractFromKey(keys[keys.length - 1], opt);
    const namespace = namespaces[namespaces.length - 1];
    let nsSeparator = opt.nsSeparator !== void 0 ? opt.nsSeparator : this.options.nsSeparator;
    if (nsSeparator === void 0) nsSeparator = ":";
    const lng = opt.lng || this.language;
    const appendNamespaceToCIMode = opt.appendNamespaceToCIMode || this.options.appendNamespaceToCIMode;
    if (lng?.toLowerCase() === "cimode") {
      if (appendNamespaceToCIMode) {
        if (returnDetails) {
          return {
            res: `${namespace}${nsSeparator}${key}`,
            usedKey: key,
            exactUsedKey: key,
            usedLng: lng,
            usedNS: namespace,
            usedParams: this.getUsedParamsDetails(opt)
          };
        }
        return `${namespace}${nsSeparator}${key}`;
      }
      if (returnDetails) {
        return {
          res: key,
          usedKey: key,
          exactUsedKey: key,
          usedLng: lng,
          usedNS: namespace,
          usedParams: this.getUsedParamsDetails(opt)
        };
      }
      return key;
    }
    const resolved = this.resolve(keys, opt);
    let res = resolved?.res;
    const resUsedKey = resolved?.usedKey || key;
    const resExactUsedKey = resolved?.exactUsedKey || key;
    const noObject = ["[object Number]", "[object Function]", "[object RegExp]"];
    const joinArrays = opt.joinArrays !== void 0 ? opt.joinArrays : this.options.joinArrays;
    const handleAsObjectInI18nFormat = !this.i18nFormat || this.i18nFormat.handleAsObject;
    const needsPluralHandling = opt.count !== void 0 && !isString(opt.count);
    const hasDefaultValue = _Translator.hasDefaultValue(opt);
    const defaultValueSuffix = needsPluralHandling ? this.pluralResolver.getSuffix(lng, opt.count, opt) : "";
    const defaultValueSuffixOrdinalFallback = opt.ordinal && needsPluralHandling ? this.pluralResolver.getSuffix(lng, opt.count, {
      ordinal: false
    }) : "";
    const needsZeroSuffixLookup = needsPluralHandling && !opt.ordinal && opt.count === 0;
    const defaultValue = needsZeroSuffixLookup && opt[`defaultValue${this.options.pluralSeparator}zero`] || opt[`defaultValue${defaultValueSuffix}`] || opt[`defaultValue${defaultValueSuffixOrdinalFallback}`] || opt.defaultValue;
    let resForObjHndl = res;
    if (handleAsObjectInI18nFormat && !res && hasDefaultValue) {
      resForObjHndl = defaultValue;
    }
    const handleAsObject = shouldHandleAsObject(resForObjHndl);
    const resType = Object.prototype.toString.apply(resForObjHndl);
    if (handleAsObjectInI18nFormat && resForObjHndl && handleAsObject && !noObject.includes(resType) && !(isString(joinArrays) && Array.isArray(resForObjHndl))) {
      if (!opt.returnObjects && !this.options.returnObjects) {
        if (!this.options.returnedObjectHandler) {
          this.logger.warn("accessing an object - but returnObjects options is not enabled!");
        }
        const r = this.options.returnedObjectHandler ? this.options.returnedObjectHandler(resUsedKey, resForObjHndl, {
          ...opt,
          ns: namespaces
        }) : `key '${key} (${this.language})' returned an object instead of string.`;
        if (returnDetails) {
          resolved.res = r;
          resolved.usedParams = this.getUsedParamsDetails(opt);
          return resolved;
        }
        return r;
      }
      if (keySeparator) {
        const resTypeIsArray = Array.isArray(resForObjHndl);
        const copy2 = resTypeIsArray ? [] : {};
        const newKeyToUse = resTypeIsArray ? resExactUsedKey : resUsedKey;
        for (const m in resForObjHndl) {
          if (Object.prototype.hasOwnProperty.call(resForObjHndl, m)) {
            const deepKey = `${newKeyToUse}${keySeparator}${m}`;
            if (hasDefaultValue && !res) {
              copy2[m] = this.translate(deepKey, {
                ...opt,
                defaultValue: shouldHandleAsObject(defaultValue) ? defaultValue[m] : void 0,
                ...{
                  joinArrays: false,
                  ns: namespaces
                }
              });
            } else {
              copy2[m] = this.translate(deepKey, {
                ...opt,
                ...{
                  joinArrays: false,
                  ns: namespaces
                }
              });
            }
            if (copy2[m] === deepKey) copy2[m] = resForObjHndl[m];
          }
        }
        res = copy2;
      }
    } else if (handleAsObjectInI18nFormat && isString(joinArrays) && Array.isArray(res)) {
      res = res.join(joinArrays);
      if (res) res = this.extendTranslation(res, keys, opt, lastKey);
    } else {
      let usedDefault = false;
      let usedKey = false;
      if (!this.isValidLookup(res) && hasDefaultValue) {
        usedDefault = true;
        res = defaultValue;
      }
      if (!this.isValidLookup(res)) {
        usedKey = true;
        res = key;
      }
      const missingKeyNoValueFallbackToKey = opt.missingKeyNoValueFallbackToKey || this.options.missingKeyNoValueFallbackToKey;
      const resForMissing = missingKeyNoValueFallbackToKey && usedKey ? void 0 : res;
      const updateMissing = hasDefaultValue && defaultValue !== res && this.options.updateMissing;
      if (usedKey || usedDefault || updateMissing) {
        this.logger.log(updateMissing ? "updateKey" : "missingKey", lng, namespace, needsPluralHandling && !updateMissing ? `${key}${this.pluralResolver.getSuffix(lng, opt.count, opt)}` : key, updateMissing ? defaultValue : res);
        if (keySeparator) {
          const fk = this.resolve(key, {
            ...opt,
            keySeparator: false
          });
          if (fk && fk.res) this.logger.warn("Seems the loaded translations were in flat JSON format instead of nested. Either set keySeparator: false on init or make sure your translations are published in nested format.");
        }
        let lngs = [];
        const fallbackLngs = this.languageUtils.getFallbackCodes(this.options.fallbackLng, opt.lng || this.language);
        if (this.options.saveMissingTo === "fallback" && fallbackLngs && fallbackLngs[0]) {
          for (let i = 0; i < fallbackLngs.length; i++) {
            lngs.push(fallbackLngs[i]);
          }
        } else if (this.options.saveMissingTo === "all") {
          lngs = this.languageUtils.toResolveHierarchy(opt.lng || this.language);
        } else {
          lngs.push(opt.lng || this.language);
        }
        const send = (l, k, specificDefaultValue) => {
          const defaultForMissing = hasDefaultValue && specificDefaultValue !== res ? specificDefaultValue : resForMissing;
          if (this.options.missingKeyHandler) {
            this.options.missingKeyHandler(l, namespace, k, defaultForMissing, updateMissing, opt);
          } else if (this.backendConnector?.saveMissing) {
            this.backendConnector.saveMissing(l, namespace, k, defaultForMissing, updateMissing, opt);
          }
          this.emit("missingKey", l, namespace, k, res);
        };
        if (this.options.saveMissing) {
          if (this.options.saveMissingPlurals && needsPluralHandling) {
            lngs.forEach((language) => {
              const suffixes = this.pluralResolver.getSuffixes(language, opt);
              if (needsZeroSuffixLookup && opt[`defaultValue${this.options.pluralSeparator}zero`] && !suffixes.includes(`${this.options.pluralSeparator}zero`)) {
                suffixes.push(`${this.options.pluralSeparator}zero`);
              }
              suffixes.forEach((suffix) => {
                send([language], key + suffix, opt[`defaultValue${suffix}`] || defaultValue);
              });
            });
          } else {
            send(lngs, key, defaultValue);
          }
        }
      }
      res = this.extendTranslation(res, keys, opt, resolved, lastKey);
      if (usedKey && res === key && this.options.appendNamespaceToMissingKey) {
        res = `${namespace}${nsSeparator}${key}`;
      }
      if ((usedKey || usedDefault) && this.options.parseMissingKeyHandler) {
        res = this.options.parseMissingKeyHandler(this.options.appendNamespaceToMissingKey ? `${namespace}${nsSeparator}${key}` : key, usedDefault ? res : void 0, opt);
      }
    }
    if (returnDetails) {
      resolved.res = res;
      resolved.usedParams = this.getUsedParamsDetails(opt);
      return resolved;
    }
    return res;
  }
  extendTranslation(res, key, opt, resolved, lastKey) {
    if (this.i18nFormat?.parse) {
      res = this.i18nFormat.parse(res, {
        ...this.options.interpolation.defaultVariables,
        ...opt
      }, opt.lng || this.language || resolved.usedLng, resolved.usedNS, resolved.usedKey, {
        resolved
      });
    } else if (!opt.skipInterpolation) {
      if (opt.interpolation) this.interpolator.init({
        ...opt,
        ...{
          interpolation: {
            ...this.options.interpolation,
            ...opt.interpolation
          }
        }
      });
      const skipOnVariables = isString(res) && (opt?.interpolation?.skipOnVariables !== void 0 ? opt.interpolation.skipOnVariables : this.options.interpolation.skipOnVariables);
      let nestBef;
      if (skipOnVariables) {
        const nb = res.match(this.interpolator.nestingRegexp);
        nestBef = nb && nb.length;
      }
      let data = opt.replace && !isString(opt.replace) ? opt.replace : opt;
      if (this.options.interpolation.defaultVariables) data = {
        ...this.options.interpolation.defaultVariables,
        ...data
      };
      res = this.interpolator.interpolate(res, data, opt.lng || this.language || resolved.usedLng, opt);
      if (skipOnVariables) {
        const na = res.match(this.interpolator.nestingRegexp);
        const nestAft = na && na.length;
        if (nestBef < nestAft) opt.nest = false;
      }
      if (!opt.lng && resolved && resolved.res) opt.lng = this.language || resolved.usedLng;
      if (opt.nest !== false) res = this.interpolator.nest(res, (...args) => {
        if (lastKey?.[0] === args[0] && !opt.context) {
          this.logger.warn(`It seems you are nesting recursively key: ${args[0]} in key: ${key[0]}`);
          return null;
        }
        return this.translate(...args, key);
      }, opt);
      if (opt.interpolation) this.interpolator.reset();
    }
    const postProcess = opt.postProcess || this.options.postProcess;
    const postProcessorNames = isString(postProcess) ? [postProcess] : postProcess;
    if (res != null && postProcessorNames?.length && opt.applyPostProcessor !== false) {
      res = postProcessor.handle(postProcessorNames, res, key, this.options && this.options.postProcessPassResolved ? {
        i18nResolved: {
          ...resolved,
          usedParams: this.getUsedParamsDetails(opt)
        },
        ...opt
      } : opt, this);
    }
    return res;
  }
  resolve(keys, opt = {}) {
    let found;
    let usedKey;
    let exactUsedKey;
    let usedLng;
    let usedNS;
    if (isString(keys)) keys = [keys];
    if (Array.isArray(keys)) keys = keys.map((k) => typeof k === "function" ? keysFromSelector(k, {
      ...this.options,
      ...opt
    }) : k);
    keys.forEach((k) => {
      if (this.isValidLookup(found)) return;
      const extracted = this.extractFromKey(k, opt);
      const key = extracted.key;
      usedKey = key;
      let namespaces = extracted.namespaces;
      if (this.options.fallbackNS) namespaces = namespaces.concat(this.options.fallbackNS);
      const needsPluralHandling = opt.count !== void 0 && !isString(opt.count);
      const needsZeroSuffixLookup = needsPluralHandling && !opt.ordinal && opt.count === 0;
      const needsContextHandling = opt.context !== void 0 && (isString(opt.context) || typeof opt.context === "number") && opt.context !== "";
      const codes = opt.lngs ? opt.lngs : this.languageUtils.toResolveHierarchy(opt.lng || this.language, opt.fallbackLng);
      namespaces.forEach((ns) => {
        if (this.isValidLookup(found)) return;
        usedNS = ns;
        if (!this.checkedLoadedFor[`${codes[0]}-${ns}`] && this.utils?.hasLoadedNamespace && !this.utils?.hasLoadedNamespace(usedNS)) {
          this.checkedLoadedFor[`${codes[0]}-${ns}`] = true;
          this.logger.warn(`key "${usedKey}" for languages "${codes.join(", ")}" won't get resolved as namespace "${usedNS}" was not yet loaded`, "This means something IS WRONG in your setup. You access the t function before i18next.init / i18next.loadNamespace / i18next.changeLanguage was done. Wait for the callback or Promise to resolve before accessing it!!!");
        }
        codes.forEach((code) => {
          if (this.isValidLookup(found)) return;
          usedLng = code;
          const finalKeys = [key];
          if (this.i18nFormat?.addLookupKeys) {
            this.i18nFormat.addLookupKeys(finalKeys, key, code, ns, opt);
          } else {
            let pluralSuffix;
            if (needsPluralHandling) pluralSuffix = this.pluralResolver.getSuffix(code, opt.count, opt);
            const zeroSuffix = `${this.options.pluralSeparator}zero`;
            const ordinalPrefix = `${this.options.pluralSeparator}ordinal${this.options.pluralSeparator}`;
            if (needsPluralHandling) {
              if (opt.ordinal && pluralSuffix.startsWith(ordinalPrefix)) {
                finalKeys.push(key + pluralSuffix.replace(ordinalPrefix, this.options.pluralSeparator));
              }
              finalKeys.push(key + pluralSuffix);
              if (needsZeroSuffixLookup) {
                finalKeys.push(key + zeroSuffix);
              }
            }
            if (needsContextHandling) {
              const contextKey = `${key}${this.options.contextSeparator || "_"}${opt.context}`;
              finalKeys.push(contextKey);
              if (needsPluralHandling) {
                if (opt.ordinal && pluralSuffix.startsWith(ordinalPrefix)) {
                  finalKeys.push(contextKey + pluralSuffix.replace(ordinalPrefix, this.options.pluralSeparator));
                }
                finalKeys.push(contextKey + pluralSuffix);
                if (needsZeroSuffixLookup) {
                  finalKeys.push(contextKey + zeroSuffix);
                }
              }
            }
          }
          let possibleKey;
          while (possibleKey = finalKeys.pop()) {
            if (!this.isValidLookup(found)) {
              exactUsedKey = possibleKey;
              found = this.getResource(code, ns, possibleKey, opt);
            }
          }
        });
      });
    });
    return {
      res: found,
      usedKey,
      exactUsedKey,
      usedLng,
      usedNS
    };
  }
  isValidLookup(res) {
    return res !== void 0 && !(!this.options.returnNull && res === null) && !(!this.options.returnEmptyString && res === "");
  }
  getResource(code, ns, key, options = {}) {
    if (this.i18nFormat?.getResource) return this.i18nFormat.getResource(code, ns, key, options);
    return this.resourceStore.getResource(code, ns, key, options);
  }
  getUsedParamsDetails(options = {}) {
    const optionsKeys = ["defaultValue", "ordinal", "context", "replace", "lng", "lngs", "fallbackLng", "ns", "keySeparator", "nsSeparator", "returnObjects", "returnDetails", "joinArrays", "postProcess", "interpolation"];
    const useOptionsReplaceForData = options.replace && !isString(options.replace);
    let data = useOptionsReplaceForData ? options.replace : options;
    if (useOptionsReplaceForData && typeof options.count !== "undefined") {
      data.count = options.count;
    }
    if (this.options.interpolation.defaultVariables) {
      data = {
        ...this.options.interpolation.defaultVariables,
        ...data
      };
    }
    if (!useOptionsReplaceForData) {
      data = {
        ...data
      };
      for (const key of optionsKeys) {
        delete data[key];
      }
    }
    return data;
  }
  static hasDefaultValue(options) {
    const prefix = "defaultValue";
    for (const option in options) {
      if (Object.prototype.hasOwnProperty.call(options, option) && option.startsWith(prefix) && void 0 !== options[option]) {
        return true;
      }
    }
    return false;
  }
};
var LanguageUtil = class {
  constructor(options) {
    this.options = options;
    this.supportedLngs = this.options.supportedLngs || false;
    this.logger = baseLogger.create("languageUtils");
  }
  getScriptPartFromCode(code) {
    code = getCleanedCode(code);
    if (!code || !code.includes("-")) return null;
    const p = code.split("-");
    if (p.length === 2) return null;
    p.pop();
    if (p[p.length - 1].toLowerCase() === "x") return null;
    return this.formatLanguageCode(p.join("-"));
  }
  getLanguagePartFromCode(code) {
    code = getCleanedCode(code);
    if (!code || !code.includes("-")) return code;
    const p = code.split("-");
    return this.formatLanguageCode(p[0]);
  }
  formatLanguageCode(code) {
    if (isString(code) && code.includes("-")) {
      let formattedCode;
      try {
        formattedCode = Intl.getCanonicalLocales(code)[0];
      } catch (e) {
      }
      if (formattedCode && this.options.lowerCaseLng) {
        formattedCode = formattedCode.toLowerCase();
      }
      if (formattedCode) return formattedCode;
      if (this.options.lowerCaseLng) {
        return code.toLowerCase();
      }
      return code;
    }
    return this.options.cleanCode || this.options.lowerCaseLng ? code.toLowerCase() : code;
  }
  isSupportedCode(code) {
    if (this.options.load === "languageOnly" || this.options.nonExplicitSupportedLngs) {
      code = this.getLanguagePartFromCode(code);
    }
    return !this.supportedLngs || !this.supportedLngs.length || this.supportedLngs.includes(code);
  }
  getBestMatchFromCodes(codes) {
    if (!codes) return null;
    let found;
    codes.forEach((code) => {
      if (found) return;
      const cleanedLng = this.formatLanguageCode(code);
      if (!this.options.supportedLngs || this.isSupportedCode(cleanedLng)) found = cleanedLng;
    });
    if (!found && this.options.supportedLngs) {
      codes.forEach((code) => {
        if (found) return;
        const lngScOnly = this.getScriptPartFromCode(code);
        if (this.isSupportedCode(lngScOnly)) return found = lngScOnly;
        const lngOnly = this.getLanguagePartFromCode(code);
        if (this.isSupportedCode(lngOnly)) return found = lngOnly;
        found = this.options.supportedLngs.find((supportedLng) => {
          if (supportedLng === lngOnly) return true;
          if (!supportedLng.includes("-") && !lngOnly.includes("-")) return false;
          if (supportedLng.includes("-") && !lngOnly.includes("-") && supportedLng.slice(0, supportedLng.indexOf("-")) === lngOnly) return true;
          if (supportedLng.startsWith(lngOnly) && lngOnly.length > 1) return true;
          return false;
        });
      });
    }
    if (!found) found = this.getFallbackCodes(this.options.fallbackLng)[0];
    return found;
  }
  getFallbackCodes(fallbacks, code) {
    if (!fallbacks) return [];
    if (typeof fallbacks === "function") fallbacks = fallbacks(code);
    if (isString(fallbacks)) fallbacks = [fallbacks];
    if (Array.isArray(fallbacks)) return fallbacks;
    if (!code) return fallbacks.default || [];
    let found = fallbacks[code];
    if (!found) found = fallbacks[this.getScriptPartFromCode(code)];
    if (!found) found = fallbacks[this.formatLanguageCode(code)];
    if (!found) found = fallbacks[this.getLanguagePartFromCode(code)];
    if (!found) found = fallbacks.default;
    return found || [];
  }
  toResolveHierarchy(code, fallbackCode) {
    const fallbackCodes = this.getFallbackCodes((fallbackCode === false ? [] : fallbackCode) || this.options.fallbackLng || [], code);
    const codes = [];
    const addCode = (c) => {
      if (!c) return;
      if (this.isSupportedCode(c)) {
        codes.push(c);
      } else {
        this.logger.warn(`rejecting language code not found in supportedLngs: ${c}`);
      }
    };
    if (isString(code) && (code.includes("-") || code.includes("_"))) {
      if (this.options.load !== "languageOnly") addCode(this.formatLanguageCode(code));
      if (this.options.load !== "languageOnly" && this.options.load !== "currentOnly") addCode(this.getScriptPartFromCode(code));
      if (this.options.load !== "currentOnly") addCode(this.getLanguagePartFromCode(code));
    } else if (isString(code)) {
      addCode(this.formatLanguageCode(code));
    }
    fallbackCodes.forEach((fc) => {
      if (!codes.includes(fc)) addCode(this.formatLanguageCode(fc));
    });
    return codes;
  }
};
var suffixesOrder = {
  zero: 0,
  one: 1,
  two: 2,
  few: 3,
  many: 4,
  other: 5
};
var dummyRule = {
  select: (count) => count === 1 ? "one" : "other",
  resolvedOptions: () => ({
    pluralCategories: ["one", "other"]
  })
};
var PluralResolver = class {
  constructor(languageUtils, options = {}) {
    this.languageUtils = languageUtils;
    this.options = options;
    this.logger = baseLogger.create("pluralResolver");
    this.pluralRulesCache = {};
  }
  clearCache() {
    this.pluralRulesCache = {};
  }
  getRule(code, options = {}) {
    const cleanedCode = getCleanedCode(code === "dev" ? "en" : code);
    const type = options.ordinal ? "ordinal" : "cardinal";
    const cacheKey = JSON.stringify({
      cleanedCode,
      type
    });
    if (cacheKey in this.pluralRulesCache) {
      return this.pluralRulesCache[cacheKey];
    }
    let rule;
    try {
      rule = new Intl.PluralRules(cleanedCode, {
        type
      });
    } catch (err) {
      if (typeof Intl === "undefined") {
        this.logger.error("No Intl support, please use an Intl polyfill!");
        return dummyRule;
      }
      if (!code.match(/-|_/)) return dummyRule;
      const lngPart = this.languageUtils.getLanguagePartFromCode(code);
      rule = this.getRule(lngPart, options);
    }
    this.pluralRulesCache[cacheKey] = rule;
    return rule;
  }
  needsPlural(code, options = {}) {
    let rule = this.getRule(code, options);
    if (!rule) rule = this.getRule("dev", options);
    return rule?.resolvedOptions().pluralCategories.length > 1;
  }
  getPluralFormsOfKey(code, key, options = {}) {
    return this.getSuffixes(code, options).map((suffix) => `${key}${suffix}`);
  }
  getSuffixes(code, options = {}) {
    let rule = this.getRule(code, options);
    if (!rule) rule = this.getRule("dev", options);
    if (!rule) return [];
    return rule.resolvedOptions().pluralCategories.sort((pluralCategory1, pluralCategory2) => suffixesOrder[pluralCategory1] - suffixesOrder[pluralCategory2]).map((pluralCategory) => `${this.options.prepend}${options.ordinal ? `ordinal${this.options.prepend}` : ""}${pluralCategory}`);
  }
  getSuffix(code, count, options = {}) {
    const rule = this.getRule(code, options);
    if (rule) {
      return `${this.options.prepend}${options.ordinal ? `ordinal${this.options.prepend}` : ""}${rule.select(count)}`;
    }
    this.logger.warn(`no plural rule found for: ${code}`);
    return this.getSuffix("dev", count, options);
  }
};
var deepFindWithDefaults = (data, defaultData, key, keySeparator = ".", ignoreJSONStructure = true) => {
  let path3 = getPathWithDefaults(data, defaultData, key);
  if (!path3 && ignoreJSONStructure && isString(key)) {
    path3 = deepFind(data, key, keySeparator);
    if (path3 === void 0) path3 = deepFind(defaultData, key, keySeparator);
  }
  return path3;
};
var regexSafe = (val) => val.replace(/\$/g, "$$$$");
var Interpolator = class {
  constructor(options = {}) {
    this.logger = baseLogger.create("interpolator");
    this.options = options;
    this.format = options?.interpolation?.format || ((value) => value);
    this.init(options);
  }
  init(options = {}) {
    if (!options.interpolation) options.interpolation = {
      escapeValue: true
    };
    const {
      escape: escape$1,
      escapeValue,
      useRawValueToEscape,
      prefix,
      prefixEscaped,
      suffix,
      suffixEscaped,
      formatSeparator,
      unescapeSuffix,
      unescapePrefix,
      nestingPrefix,
      nestingPrefixEscaped,
      nestingSuffix,
      nestingSuffixEscaped,
      nestingOptionsSeparator,
      maxReplaces,
      alwaysFormat
    } = options.interpolation;
    this.escape = escape$1 !== void 0 ? escape$1 : escape;
    this.escapeValue = escapeValue !== void 0 ? escapeValue : true;
    this.useRawValueToEscape = useRawValueToEscape !== void 0 ? useRawValueToEscape : false;
    this.prefix = prefix ? regexEscape(prefix) : prefixEscaped || "{{";
    this.suffix = suffix ? regexEscape(suffix) : suffixEscaped || "}}";
    this.formatSeparator = formatSeparator || ",";
    this.unescapePrefix = unescapeSuffix ? "" : unescapePrefix ? regexEscape(unescapePrefix) : "-";
    this.unescapeSuffix = this.unescapePrefix ? "" : unescapeSuffix ? regexEscape(unescapeSuffix) : "";
    this.nestingPrefix = nestingPrefix ? regexEscape(nestingPrefix) : nestingPrefixEscaped || regexEscape("$t(");
    this.nestingSuffix = nestingSuffix ? regexEscape(nestingSuffix) : nestingSuffixEscaped || regexEscape(")");
    this.nestingOptionsSeparator = nestingOptionsSeparator || ",";
    this.maxReplaces = maxReplaces || 1e3;
    this.alwaysFormat = alwaysFormat !== void 0 ? alwaysFormat : false;
    this.resetRegExp();
  }
  reset() {
    if (this.options) this.init(this.options);
  }
  resetRegExp() {
    const getOrResetRegExp = (existingRegExp, pattern) => {
      if (existingRegExp?.source === pattern) {
        existingRegExp.lastIndex = 0;
        return existingRegExp;
      }
      return new RegExp(pattern, "g");
    };
    this.regexp = getOrResetRegExp(this.regexp, `${this.prefix}(.+?)${this.suffix}`);
    this.regexpUnescape = getOrResetRegExp(this.regexpUnescape, `${this.prefix}${this.unescapePrefix}(.+?)${this.unescapeSuffix}${this.suffix}`);
    this.nestingRegexp = getOrResetRegExp(this.nestingRegexp, `${this.nestingPrefix}((?:[^()"']+|"[^"]*"|'[^']*'|\\((?:[^()]|"[^"]*"|'[^']*')*\\))*?)${this.nestingSuffix}`);
  }
  interpolate(str, data, lng, options) {
    let match;
    let value;
    let replaces;
    const defaultData = this.options && this.options.interpolation && this.options.interpolation.defaultVariables || {};
    const handleFormat = (key) => {
      if (!key.includes(this.formatSeparator)) {
        const path3 = deepFindWithDefaults(data, defaultData, key, this.options.keySeparator, this.options.ignoreJSONStructure);
        return this.alwaysFormat ? this.format(path3, void 0, lng, {
          ...options,
          ...data,
          interpolationkey: key
        }) : path3;
      }
      const p = key.split(this.formatSeparator);
      const k = p.shift().trim();
      const f = p.join(this.formatSeparator).trim();
      return this.format(deepFindWithDefaults(data, defaultData, k, this.options.keySeparator, this.options.ignoreJSONStructure), f, lng, {
        ...options,
        ...data,
        interpolationkey: k
      });
    };
    this.resetRegExp();
    if (!this.escapeValue && typeof str === "string" && /\$t\([^)]*\{[^}]*\{\{/.test(str)) {
      this.logger.warn("nesting options string contains interpolated variables with escapeValue: false \u2014 if any of those values are attacker-controlled they can inject additional nesting options (e.g. redirect lng/ns). Sanitise untrusted input before passing it to t(), or keep escapeValue: true.");
    }
    const missingInterpolationHandler = options?.missingInterpolationHandler || this.options.missingInterpolationHandler;
    const skipOnVariables = options?.interpolation?.skipOnVariables !== void 0 ? options.interpolation.skipOnVariables : this.options.interpolation.skipOnVariables;
    const todos = [{
      regex: this.regexpUnescape,
      safeValue: (val) => regexSafe(val)
    }, {
      regex: this.regexp,
      safeValue: (val) => this.escapeValue ? regexSafe(this.escape(val)) : regexSafe(val)
    }];
    todos.forEach((todo) => {
      replaces = 0;
      while (match = todo.regex.exec(str)) {
        const matchedVar = match[1].trim();
        value = handleFormat(matchedVar);
        if (value === void 0) {
          if (typeof missingInterpolationHandler === "function") {
            const temp = missingInterpolationHandler(str, match, options);
            value = isString(temp) ? temp : "";
          } else if (options && Object.prototype.hasOwnProperty.call(options, matchedVar)) {
            value = "";
          } else if (skipOnVariables) {
            value = match[0];
            continue;
          } else {
            this.logger.warn(`missed to pass in variable ${matchedVar} for interpolating ${str}`);
            value = "";
          }
        } else if (!isString(value) && !this.useRawValueToEscape) {
          value = makeString(value);
        }
        const safeValue = todo.safeValue(value);
        str = str.replace(match[0], safeValue);
        if (skipOnVariables) {
          todo.regex.lastIndex += value.length;
          todo.regex.lastIndex -= match[0].length;
        } else {
          todo.regex.lastIndex = 0;
        }
        replaces++;
        if (replaces >= this.maxReplaces) {
          break;
        }
      }
    });
    return str;
  }
  nest(str, fc, options = {}) {
    let match;
    let value;
    let clonedOptions;
    const handleHasOptions = (key, inheritedOptions) => {
      const sep = this.nestingOptionsSeparator;
      if (!key.includes(sep)) return key;
      const c = key.split(new RegExp(`${regexEscape(sep)}[ ]*{`));
      let optionsString = `{${c[1]}`;
      key = c[0];
      optionsString = this.interpolate(optionsString, clonedOptions);
      const matchedSingleQuotes = optionsString.match(/'/g);
      const matchedDoubleQuotes = optionsString.match(/"/g);
      if ((matchedSingleQuotes?.length ?? 0) % 2 === 0 && !matchedDoubleQuotes || (matchedDoubleQuotes?.length ?? 0) % 2 !== 0) {
        optionsString = optionsString.replace(/'/g, '"');
      }
      try {
        clonedOptions = JSON.parse(optionsString);
        if (inheritedOptions) clonedOptions = {
          ...inheritedOptions,
          ...clonedOptions
        };
      } catch (e) {
        this.logger.warn(`failed parsing options string in nesting for key ${key}`, e);
        return `${key}${sep}${optionsString}`;
      }
      if (clonedOptions.defaultValue && clonedOptions.defaultValue.includes(this.prefix)) delete clonedOptions.defaultValue;
      return key;
    };
    while (match = this.nestingRegexp.exec(str)) {
      let formatters = [];
      clonedOptions = {
        ...options
      };
      clonedOptions = clonedOptions.replace && !isString(clonedOptions.replace) ? clonedOptions.replace : clonedOptions;
      clonedOptions.applyPostProcessor = false;
      delete clonedOptions.defaultValue;
      const keyEndIndex = /{.*}/.test(match[1]) ? match[1].lastIndexOf("}") + 1 : match[1].indexOf(this.formatSeparator);
      if (keyEndIndex !== -1) {
        formatters = match[1].slice(keyEndIndex).split(this.formatSeparator).map((elem) => elem.trim()).filter(Boolean);
        match[1] = match[1].slice(0, keyEndIndex);
      }
      value = fc(handleHasOptions.call(this, match[1].trim(), clonedOptions), clonedOptions);
      if (value && match[0] === str && !isString(value)) return value;
      if (!isString(value)) value = makeString(value);
      if (!value) {
        this.logger.warn(`missed to resolve ${match[1]} for nesting ${str}`);
        value = "";
      }
      if (formatters.length) {
        value = formatters.reduce((v, f) => this.format(v, f, options.lng, {
          ...options,
          interpolationkey: match[1].trim()
        }), value.trim());
      }
      str = str.replace(match[0], value);
      this.regexp.lastIndex = 0;
    }
    return str;
  }
};
var parseFormatStr = (formatStr) => {
  let formatName = formatStr.toLowerCase().trim();
  const formatOptions = {};
  if (formatStr.includes("(")) {
    const p = formatStr.split("(");
    formatName = p[0].toLowerCase().trim();
    const optStr = p[1].slice(0, -1);
    if (formatName === "currency" && !optStr.includes(":")) {
      if (!formatOptions.currency) formatOptions.currency = optStr.trim();
    } else if (formatName === "relativetime" && !optStr.includes(":")) {
      if (!formatOptions.range) formatOptions.range = optStr.trim();
    } else {
      const opts = optStr.split(";");
      opts.forEach((opt) => {
        if (opt) {
          const [key, ...rest] = opt.split(":");
          const val = rest.join(":").trim().replace(/^'+|'+$/g, "");
          const trimmedKey = key.trim();
          if (!formatOptions[trimmedKey]) formatOptions[trimmedKey] = val;
          if (val === "false") formatOptions[trimmedKey] = false;
          if (val === "true") formatOptions[trimmedKey] = true;
          if (!isNaN(val)) formatOptions[trimmedKey] = parseInt(val, 10);
        }
      });
    }
  }
  return {
    formatName,
    formatOptions
  };
};
var createCachedFormatter = (fn) => {
  const cache = {};
  return (v, l, o) => {
    let optForCache = o;
    if (o && o.interpolationkey && o.formatParams && o.formatParams[o.interpolationkey] && o[o.interpolationkey]) {
      optForCache = {
        ...optForCache,
        [o.interpolationkey]: void 0
      };
    }
    const key = l + JSON.stringify(optForCache);
    let frm = cache[key];
    if (!frm) {
      frm = fn(getCleanedCode(l), o);
      cache[key] = frm;
    }
    return frm(v);
  };
};
var createNonCachedFormatter = (fn) => (v, l, o) => fn(getCleanedCode(l), o)(v);
var Formatter = class {
  constructor(options = {}) {
    this.logger = baseLogger.create("formatter");
    this.options = options;
    this.init(options);
  }
  init(services, options = {
    interpolation: {}
  }) {
    this.formatSeparator = options.interpolation.formatSeparator || ",";
    const cf = options.cacheInBuiltFormats ? createCachedFormatter : createNonCachedFormatter;
    this.formats = {
      number: cf((lng, opt) => {
        const formatter = new Intl.NumberFormat(lng, {
          ...opt
        });
        return (val) => formatter.format(val);
      }),
      currency: cf((lng, opt) => {
        const formatter = new Intl.NumberFormat(lng, {
          ...opt,
          style: "currency"
        });
        return (val) => formatter.format(val);
      }),
      datetime: cf((lng, opt) => {
        const formatter = new Intl.DateTimeFormat(lng, {
          ...opt
        });
        return (val) => formatter.format(val);
      }),
      relativetime: cf((lng, opt) => {
        const formatter = new Intl.RelativeTimeFormat(lng, {
          ...opt
        });
        return (val) => formatter.format(val, opt.range || "day");
      }),
      list: cf((lng, opt) => {
        const formatter = new Intl.ListFormat(lng, {
          ...opt
        });
        return (val) => formatter.format(val);
      })
    };
  }
  add(name, fc) {
    this.formats[name.toLowerCase().trim()] = fc;
  }
  addCached(name, fc) {
    this.formats[name.toLowerCase().trim()] = createCachedFormatter(fc);
  }
  format(value, format, lng, options = {}) {
    if (!format) return value;
    if (value == null) return value;
    const formats = format.split(this.formatSeparator);
    if (formats.length > 1 && formats[0].indexOf("(") > 1 && !formats[0].includes(")") && formats.find((f) => f.includes(")"))) {
      const lastIndex = formats.findIndex((f) => f.includes(")"));
      formats[0] = [formats[0], ...formats.splice(1, lastIndex)].join(this.formatSeparator);
    }
    const result = formats.reduce((mem, f) => {
      const {
        formatName,
        formatOptions
      } = parseFormatStr(f);
      if (this.formats[formatName]) {
        let formatted = mem;
        try {
          const valOptions = options?.formatParams?.[options.interpolationkey] || {};
          const l = valOptions.locale || valOptions.lng || options.locale || options.lng || lng;
          formatted = this.formats[formatName](mem, l, {
            ...formatOptions,
            ...options,
            ...valOptions
          });
        } catch (error) {
          this.logger.warn(error);
        }
        return formatted;
      } else {
        this.logger.warn(`there was no format function for ${formatName}`);
      }
      return mem;
    }, value);
    return result;
  }
};
var removePending = (q, name) => {
  if (q.pending[name] !== void 0) {
    delete q.pending[name];
    q.pendingCount--;
  }
};
var Connector = class extends EventEmitter {
  constructor(backend, store, services, options = {}) {
    super();
    this.backend = backend;
    this.store = store;
    this.services = services;
    this.languageUtils = services.languageUtils;
    this.options = options;
    this.logger = baseLogger.create("backendConnector");
    this.waitingReads = [];
    this.maxParallelReads = options.maxParallelReads || 10;
    this.readingCalls = 0;
    this.maxRetries = options.maxRetries >= 0 ? options.maxRetries : 5;
    this.retryTimeout = options.retryTimeout >= 1 ? options.retryTimeout : 350;
    this.state = {};
    this.queue = [];
    this.backend?.init?.(services, options.backend, options);
  }
  queueLoad(languages, namespaces, options, callback) {
    const toLoad = {};
    const pending = {};
    const toLoadLanguages = {};
    const toLoadNamespaces = {};
    languages.forEach((lng) => {
      let hasAllNamespaces = true;
      namespaces.forEach((ns) => {
        const name = `${lng}|${ns}`;
        if (!options.reload && this.store.hasResourceBundle(lng, ns)) {
          this.state[name] = 2;
        } else if (this.state[name] < 0) ;
        else if (this.state[name] === 1) {
          if (pending[name] === void 0) pending[name] = true;
        } else {
          this.state[name] = 1;
          hasAllNamespaces = false;
          if (pending[name] === void 0) pending[name] = true;
          if (toLoad[name] === void 0) toLoad[name] = true;
          if (toLoadNamespaces[ns] === void 0) toLoadNamespaces[ns] = true;
        }
      });
      if (!hasAllNamespaces) toLoadLanguages[lng] = true;
    });
    if (Object.keys(toLoad).length || Object.keys(pending).length) {
      this.queue.push({
        pending,
        pendingCount: Object.keys(pending).length,
        loaded: {},
        errors: [],
        callback
      });
    }
    return {
      toLoad: Object.keys(toLoad),
      pending: Object.keys(pending),
      toLoadLanguages: Object.keys(toLoadLanguages),
      toLoadNamespaces: Object.keys(toLoadNamespaces)
    };
  }
  loaded(name, err, data) {
    const s = name.split("|");
    const lng = s[0];
    const ns = s[1];
    if (err) this.emit("failedLoading", lng, ns, err);
    if (!err && data) {
      this.store.addResourceBundle(lng, ns, data, void 0, void 0, {
        skipCopy: true
      });
    }
    this.state[name] = err ? -1 : 2;
    if (err && data) this.state[name] = 0;
    const loaded = {};
    this.queue.forEach((q) => {
      pushPath(q.loaded, [lng], ns);
      removePending(q, name);
      if (err) q.errors.push(err);
      if (q.pendingCount === 0 && !q.done) {
        Object.keys(q.loaded).forEach((l) => {
          if (!loaded[l]) loaded[l] = {};
          const loadedKeys = q.loaded[l];
          if (loadedKeys.length) {
            loadedKeys.forEach((n) => {
              if (loaded[l][n] === void 0) loaded[l][n] = true;
            });
          }
        });
        q.done = true;
        if (q.errors.length) {
          q.callback(q.errors);
        } else {
          q.callback();
        }
      }
    });
    this.emit("loaded", loaded);
    this.queue = this.queue.filter((q) => !q.done);
  }
  read(lng, ns, fcName, tried = 0, wait = this.retryTimeout, callback) {
    if (!lng.length) return callback(null, {});
    if (this.readingCalls >= this.maxParallelReads) {
      this.waitingReads.push({
        lng,
        ns,
        fcName,
        tried,
        wait,
        callback
      });
      return;
    }
    this.readingCalls++;
    const resolver = (err, data) => {
      this.readingCalls--;
      if (this.waitingReads.length > 0) {
        const next = this.waitingReads.shift();
        this.read(next.lng, next.ns, next.fcName, next.tried, next.wait, next.callback);
      }
      if (err && data && tried < this.maxRetries) {
        setTimeout(() => {
          this.read(lng, ns, fcName, tried + 1, wait * 2, callback);
        }, wait);
        return;
      }
      callback(err, data);
    };
    const fc = this.backend[fcName].bind(this.backend);
    if (fc.length === 2) {
      try {
        const r = fc(lng, ns);
        if (r && typeof r.then === "function") {
          r.then((data) => resolver(null, data)).catch(resolver);
        } else {
          resolver(null, r);
        }
      } catch (err) {
        resolver(err);
      }
      return;
    }
    return fc(lng, ns, resolver);
  }
  prepareLoading(languages, namespaces, options = {}, callback) {
    if (!this.backend) {
      this.logger.warn("No backend was added via i18next.use. Will not load resources.");
      return callback && callback();
    }
    if (isString(languages)) languages = this.languageUtils.toResolveHierarchy(languages);
    if (isString(namespaces)) namespaces = [namespaces];
    const toLoad = this.queueLoad(languages, namespaces, options, callback);
    if (!toLoad.toLoad.length) {
      if (!toLoad.pending.length) callback();
      return null;
    }
    toLoad.toLoad.forEach((name) => {
      this.loadOne(name);
    });
  }
  load(languages, namespaces, callback) {
    this.prepareLoading(languages, namespaces, {}, callback);
  }
  reload(languages, namespaces, callback) {
    this.prepareLoading(languages, namespaces, {
      reload: true
    }, callback);
  }
  loadOne(name, prefix = "") {
    const s = name.split("|");
    const lng = s[0];
    const ns = s[1];
    this.read(lng, ns, "read", void 0, void 0, (err, data) => {
      if (err) this.logger.warn(`${prefix}loading namespace ${ns} for language ${lng} failed`, err);
      if (!err && data) this.logger.log(`${prefix}loaded namespace ${ns} for language ${lng}`, data);
      this.loaded(name, err, data);
    });
  }
  saveMissing(languages, namespace, key, fallbackValue, isUpdate, options = {}, clb = () => {
  }) {
    if (this.services?.utils?.hasLoadedNamespace && !this.services?.utils?.hasLoadedNamespace(namespace)) {
      this.logger.warn(`did not save key "${key}" as the namespace "${namespace}" was not yet loaded`, "This means something IS WRONG in your setup. You access the t function before i18next.init / i18next.loadNamespace / i18next.changeLanguage was done. Wait for the callback or Promise to resolve before accessing it!!!");
      return;
    }
    if (key === void 0 || key === null || key === "") return;
    if (this.backend?.create) {
      const opts = {
        ...options,
        isUpdate
      };
      const fc = this.backend.create.bind(this.backend);
      if (fc.length < 6) {
        try {
          let r;
          if (fc.length === 5) {
            r = fc(languages, namespace, key, fallbackValue, opts);
          } else {
            r = fc(languages, namespace, key, fallbackValue);
          }
          if (r && typeof r.then === "function") {
            r.then((data) => clb(null, data)).catch(clb);
          } else {
            clb(null, r);
          }
        } catch (err) {
          clb(err);
        }
      } else {
        fc(languages, namespace, key, fallbackValue, clb, opts);
      }
    }
    if (!languages || !languages[0]) return;
    this.store.addResource(languages[0], namespace, key, fallbackValue);
  }
};
var get = () => ({
  debug: false,
  initAsync: true,
  ns: ["translation"],
  defaultNS: ["translation"],
  fallbackLng: ["dev"],
  fallbackNS: false,
  supportedLngs: false,
  nonExplicitSupportedLngs: false,
  load: "all",
  preload: false,
  keySeparator: ".",
  nsSeparator: ":",
  pluralSeparator: "_",
  contextSeparator: "_",
  enableSelector: false,
  partialBundledLanguages: false,
  saveMissing: false,
  updateMissing: false,
  saveMissingTo: "fallback",
  saveMissingPlurals: true,
  missingKeyHandler: false,
  missingInterpolationHandler: false,
  postProcess: false,
  postProcessPassResolved: false,
  returnNull: false,
  returnEmptyString: true,
  returnObjects: false,
  joinArrays: false,
  returnedObjectHandler: false,
  parseMissingKeyHandler: false,
  appendNamespaceToMissingKey: false,
  appendNamespaceToCIMode: false,
  overloadTranslationOptionHandler: (args) => {
    let ret = {};
    if (typeof args[1] === "object") ret = args[1];
    if (isString(args[1])) ret.defaultValue = args[1];
    if (isString(args[2])) ret.tDescription = args[2];
    if (typeof args[2] === "object" || typeof args[3] === "object") {
      const options = args[3] || args[2];
      Object.keys(options).forEach((key) => {
        ret[key] = options[key];
      });
    }
    return ret;
  },
  interpolation: {
    escapeValue: true,
    prefix: "{{",
    suffix: "}}",
    formatSeparator: ",",
    unescapePrefix: "-",
    nestingPrefix: "$t(",
    nestingSuffix: ")",
    nestingOptionsSeparator: ",",
    maxReplaces: 1e3,
    skipOnVariables: true
  },
  cacheInBuiltFormats: true
});
var transformOptions = (options) => {
  if (isString(options.ns)) options.ns = [options.ns];
  if (isString(options.fallbackLng)) options.fallbackLng = [options.fallbackLng];
  if (isString(options.fallbackNS)) options.fallbackNS = [options.fallbackNS];
  if (options.supportedLngs && !options.supportedLngs.includes("cimode")) {
    options.supportedLngs = options.supportedLngs.concat(["cimode"]);
  }
  return options;
};
var noop = () => {
};
var bindMemberFunctions = (inst) => {
  const mems = Object.getOwnPropertyNames(Object.getPrototypeOf(inst));
  mems.forEach((mem) => {
    if (typeof inst[mem] === "function") {
      inst[mem] = inst[mem].bind(inst);
    }
  });
};
var I18n = class _I18n extends EventEmitter {
  constructor(options = {}, callback) {
    super();
    this.options = transformOptions(options);
    this.services = {};
    this.logger = baseLogger;
    this.modules = {
      external: []
    };
    bindMemberFunctions(this);
    if (callback && !this.isInitialized && !options.isClone) {
      if (!this.options.initAsync) {
        this.init(options, callback);
        return this;
      }
      setTimeout(() => {
        this.init(options, callback);
      }, 0);
    }
  }
  init(options = {}, callback) {
    this.isInitializing = true;
    if (typeof options === "function") {
      callback = options;
      options = {};
    }
    if (options.defaultNS == null && options.ns) {
      if (isString(options.ns)) {
        options.defaultNS = options.ns;
      } else if (!options.ns.includes("translation")) {
        options.defaultNS = options.ns[0];
      }
    }
    const defOpts = get();
    this.options = {
      ...defOpts,
      ...this.options,
      ...transformOptions(options)
    };
    this.options.interpolation = {
      ...defOpts.interpolation,
      ...this.options.interpolation
    };
    if (options.keySeparator !== void 0) {
      this.options.userDefinedKeySeparator = options.keySeparator;
    }
    if (options.nsSeparator !== void 0) {
      this.options.userDefinedNsSeparator = options.nsSeparator;
    }
    if (typeof this.options.overloadTranslationOptionHandler !== "function") {
      this.options.overloadTranslationOptionHandler = defOpts.overloadTranslationOptionHandler;
    }
    const createClassOnDemand = (ClassOrObject) => {
      if (!ClassOrObject) return null;
      if (typeof ClassOrObject === "function") return new ClassOrObject();
      return ClassOrObject;
    };
    if (!this.options.isClone) {
      if (this.modules.logger) {
        baseLogger.init(createClassOnDemand(this.modules.logger), this.options);
      } else {
        baseLogger.init(null, this.options);
      }
      let formatter;
      if (this.modules.formatter) {
        formatter = this.modules.formatter;
      } else {
        formatter = Formatter;
      }
      const lu = new LanguageUtil(this.options);
      this.store = new ResourceStore(this.options.resources, this.options);
      const s = this.services;
      s.logger = baseLogger;
      s.resourceStore = this.store;
      s.languageUtils = lu;
      s.pluralResolver = new PluralResolver(lu, {
        prepend: this.options.pluralSeparator
      });
      if (formatter) {
        s.formatter = createClassOnDemand(formatter);
        if (s.formatter.init) s.formatter.init(s, this.options);
        this.options.interpolation.format = s.formatter.format.bind(s.formatter);
      }
      s.interpolator = new Interpolator(this.options);
      s.utils = {
        hasLoadedNamespace: this.hasLoadedNamespace.bind(this)
      };
      s.backendConnector = new Connector(createClassOnDemand(this.modules.backend), s.resourceStore, s, this.options);
      s.backendConnector.on("*", (event, ...args) => {
        this.emit(event, ...args);
      });
      if (this.modules.languageDetector) {
        s.languageDetector = createClassOnDemand(this.modules.languageDetector);
        if (s.languageDetector.init) s.languageDetector.init(s, this.options.detection, this.options);
      }
      if (this.modules.i18nFormat) {
        s.i18nFormat = createClassOnDemand(this.modules.i18nFormat);
        if (s.i18nFormat.init) s.i18nFormat.init(this);
      }
      this.translator = new Translator(this.services, this.options);
      this.translator.on("*", (event, ...args) => {
        this.emit(event, ...args);
      });
      this.modules.external.forEach((m) => {
        if (m.init) m.init(this);
      });
    }
    this.format = this.options.interpolation.format;
    if (!callback) callback = noop;
    if (this.options.fallbackLng && !this.services.languageDetector && !this.options.lng) {
      const codes = this.services.languageUtils.getFallbackCodes(this.options.fallbackLng);
      if (codes.length > 0 && codes[0] !== "dev") this.options.lng = codes[0];
    }
    if (!this.services.languageDetector && !this.options.lng) {
      this.logger.warn("init: no languageDetector is used and no lng is defined");
    }
    const storeApi = ["getResource", "hasResourceBundle", "getResourceBundle", "getDataByLanguage"];
    storeApi.forEach((fcName) => {
      this[fcName] = (...args) => this.store[fcName](...args);
    });
    const storeApiChained = ["addResource", "addResources", "addResourceBundle", "removeResourceBundle"];
    storeApiChained.forEach((fcName) => {
      this[fcName] = (...args) => {
        this.store[fcName](...args);
        return this;
      };
    });
    const deferred = defer();
    const load = () => {
      const finish = (err, t2) => {
        this.isInitializing = false;
        if (this.isInitialized && !this.initializedStoreOnce) this.logger.warn("init: i18next is already initialized. You should call init just once!");
        this.isInitialized = true;
        if (!this.options.isClone) this.logger.log("initialized", this.options);
        this.emit("initialized", this.options);
        deferred.resolve(t2);
        callback(err, t2);
      };
      if ((this.languages || this.isLanguageChangingTo) && !this.isInitialized) return finish(null, this.t.bind(this));
      this.changeLanguage(this.options.lng, finish);
    };
    if (this.options.resources || !this.options.initAsync) {
      load();
    } else {
      setTimeout(load, 0);
    }
    return deferred;
  }
  loadResources(language, callback = noop) {
    let usedCallback = callback;
    const usedLng = isString(language) ? language : this.language;
    if (typeof language === "function") usedCallback = language;
    if (!this.options.resources || this.options.partialBundledLanguages) {
      if (usedLng?.toLowerCase() === "cimode" && (!this.options.preload || this.options.preload.length === 0)) return usedCallback();
      const toLoad = [];
      const append = (lng) => {
        if (!lng) return;
        if (lng === "cimode") return;
        const lngs = this.services.languageUtils.toResolveHierarchy(lng);
        lngs.forEach((l) => {
          if (l === "cimode") return;
          if (!toLoad.includes(l)) toLoad.push(l);
        });
      };
      if (!usedLng) {
        const fallbacks = this.services.languageUtils.getFallbackCodes(this.options.fallbackLng);
        fallbacks.forEach((l) => append(l));
      } else {
        append(usedLng);
      }
      this.options.preload?.forEach?.((l) => append(l));
      this.services.backendConnector.load(toLoad, this.options.ns, (e) => {
        if (!e && !this.resolvedLanguage && this.language) this.setResolvedLanguage(this.language);
        usedCallback(e);
      });
    } else {
      usedCallback(null);
    }
  }
  reloadResources(lngs, ns, callback) {
    const deferred = defer();
    if (typeof lngs === "function") {
      callback = lngs;
      lngs = void 0;
    }
    if (typeof ns === "function") {
      callback = ns;
      ns = void 0;
    }
    if (!lngs) lngs = this.languages;
    if (!ns) ns = this.options.ns;
    if (!callback) callback = noop;
    this.services.backendConnector.reload(lngs, ns, (err) => {
      deferred.resolve();
      callback(err);
    });
    return deferred;
  }
  use(module) {
    if (!module) throw new Error("You are passing an undefined module! Please check the object you are passing to i18next.use()");
    if (!module.type) throw new Error("You are passing a wrong module! Please check the object you are passing to i18next.use()");
    if (module.type === "backend") {
      this.modules.backend = module;
    }
    if (module.type === "logger" || module.log && module.warn && module.error) {
      this.modules.logger = module;
    }
    if (module.type === "languageDetector") {
      this.modules.languageDetector = module;
    }
    if (module.type === "i18nFormat") {
      this.modules.i18nFormat = module;
    }
    if (module.type === "postProcessor") {
      postProcessor.addPostProcessor(module);
    }
    if (module.type === "formatter") {
      this.modules.formatter = module;
    }
    if (module.type === "3rdParty") {
      this.modules.external.push(module);
    }
    return this;
  }
  setResolvedLanguage(l) {
    if (!l || !this.languages) return;
    if (["cimode", "dev"].includes(l)) return;
    for (let li = 0; li < this.languages.length; li++) {
      const lngInLngs = this.languages[li];
      if (["cimode", "dev"].includes(lngInLngs)) continue;
      if (this.store.hasLanguageSomeTranslations(lngInLngs)) {
        this.resolvedLanguage = lngInLngs;
        break;
      }
    }
    if (!this.resolvedLanguage && !this.languages.includes(l) && this.store.hasLanguageSomeTranslations(l)) {
      this.resolvedLanguage = l;
      this.languages.unshift(l);
    }
  }
  changeLanguage(lng, callback) {
    this.isLanguageChangingTo = lng;
    const deferred = defer();
    this.emit("languageChanging", lng);
    const setLngProps = (l) => {
      this.language = l;
      this.languages = this.services.languageUtils.toResolveHierarchy(l);
      this.resolvedLanguage = void 0;
      this.setResolvedLanguage(l);
    };
    const done = (err, l) => {
      if (l) {
        if (this.isLanguageChangingTo === lng) {
          setLngProps(l);
          this.translator.changeLanguage(l);
          this.isLanguageChangingTo = void 0;
          this.emit("languageChanged", l);
          this.logger.log("languageChanged", l);
        }
      } else {
        this.isLanguageChangingTo = void 0;
      }
      deferred.resolve((...args) => this.t(...args));
      if (callback) callback(err, (...args) => this.t(...args));
    };
    const setLng = (lngs) => {
      if (!lng && !lngs && this.services.languageDetector) lngs = [];
      const fl = isString(lngs) ? lngs : lngs && lngs[0];
      const l = this.store.hasLanguageSomeTranslations(fl) ? fl : this.services.languageUtils.getBestMatchFromCodes(isString(lngs) ? [lngs] : lngs);
      if (l) {
        if (!this.language) {
          setLngProps(l);
        }
        if (!this.translator.language) this.translator.changeLanguage(l);
        this.services.languageDetector?.cacheUserLanguage?.(l);
      }
      this.loadResources(l, (err) => {
        done(err, l);
      });
    };
    if (!lng && this.services.languageDetector && !this.services.languageDetector.async) {
      setLng(this.services.languageDetector.detect());
    } else if (!lng && this.services.languageDetector && this.services.languageDetector.async) {
      if (this.services.languageDetector.detect.length === 0) {
        this.services.languageDetector.detect().then(setLng);
      } else {
        this.services.languageDetector.detect(setLng);
      }
    } else {
      setLng(lng);
    }
    return deferred;
  }
  getFixedT(lng, ns, keyPrefix, fixedOpts) {
    const scopeNs = fixedOpts?.scopeNs;
    const fixedT = (key, opts, ...rest) => {
      let o;
      if (typeof opts !== "object") {
        o = this.options.overloadTranslationOptionHandler([key, opts].concat(rest));
      } else {
        o = {
          ...opts
        };
      }
      o.lng = o.lng || fixedT.lng;
      o.lngs = o.lngs || fixedT.lngs;
      const explicitCallNs = o.ns !== void 0 && o.ns !== null;
      o.ns = o.ns || fixedT.ns;
      if (o.keyPrefix !== "") o.keyPrefix = o.keyPrefix || keyPrefix || fixedT.keyPrefix;
      const selectorOpts = {
        ...this.options,
        ...o
      };
      if (Array.isArray(scopeNs) && !explicitCallNs) selectorOpts.ns = scopeNs;
      if (typeof o.keyPrefix === "function") o.keyPrefix = keysFromSelector(o.keyPrefix, selectorOpts);
      const keySeparator = this.options.keySeparator || ".";
      let resultKey;
      if (o.keyPrefix && Array.isArray(key)) {
        resultKey = key.map((k) => {
          if (typeof k === "function") k = keysFromSelector(k, selectorOpts);
          return `${o.keyPrefix}${keySeparator}${k}`;
        });
      } else {
        if (typeof key === "function") key = keysFromSelector(key, selectorOpts);
        resultKey = o.keyPrefix ? `${o.keyPrefix}${keySeparator}${key}` : key;
      }
      return this.t(resultKey, o);
    };
    if (isString(lng)) {
      fixedT.lng = lng;
    } else {
      fixedT.lngs = lng;
    }
    fixedT.ns = ns;
    fixedT.keyPrefix = keyPrefix;
    return fixedT;
  }
  t(...args) {
    return this.translator?.translate(...args);
  }
  exists(...args) {
    return this.translator?.exists(...args);
  }
  setDefaultNamespace(ns) {
    this.options.defaultNS = ns;
  }
  hasLoadedNamespace(ns, options = {}) {
    if (!this.isInitialized) {
      this.logger.warn("hasLoadedNamespace: i18next was not initialized", this.languages);
      return false;
    }
    if (!this.languages || !this.languages.length) {
      this.logger.warn("hasLoadedNamespace: i18n.languages were undefined or empty", this.languages);
      return false;
    }
    const lng = options.lng || this.resolvedLanguage || this.languages[0];
    const fallbackLng = this.options ? this.options.fallbackLng : false;
    const lastLng = this.languages[this.languages.length - 1];
    if (lng.toLowerCase() === "cimode") return true;
    const loadNotPending = (l, n) => {
      const loadState = this.services.backendConnector.state[`${l}|${n}`];
      return loadState === -1 || loadState === 0 || loadState === 2;
    };
    if (options.precheck) {
      const preResult = options.precheck(this, loadNotPending);
      if (preResult !== void 0) return preResult;
    }
    if (this.hasResourceBundle(lng, ns)) return true;
    if (!this.services.backendConnector.backend || this.options.resources && !this.options.partialBundledLanguages) return true;
    if (loadNotPending(lng, ns) && (!fallbackLng || loadNotPending(lastLng, ns))) return true;
    return false;
  }
  loadNamespaces(ns, callback) {
    const deferred = defer();
    if (!this.options.ns) {
      if (callback) callback();
      return Promise.resolve();
    }
    if (isString(ns)) ns = [ns];
    ns.forEach((n) => {
      if (!this.options.ns.includes(n)) this.options.ns.push(n);
    });
    this.loadResources((err) => {
      deferred.resolve();
      if (callback) callback(err);
    });
    return deferred;
  }
  loadLanguages(lngs, callback) {
    const deferred = defer();
    if (isString(lngs)) lngs = [lngs];
    const preloaded = this.options.preload || [];
    const newLngs = lngs.filter((lng) => !preloaded.includes(lng) && this.services.languageUtils.isSupportedCode(lng));
    if (!newLngs.length) {
      if (callback) callback();
      return Promise.resolve();
    }
    this.options.preload = preloaded.concat(newLngs);
    this.loadResources((err) => {
      deferred.resolve();
      if (callback) callback(err);
    });
    return deferred;
  }
  dir(lng) {
    if (!lng) lng = this.resolvedLanguage || (this.languages?.length > 0 ? this.languages[0] : this.language);
    if (!lng) return "rtl";
    try {
      const l = new Intl.Locale(lng);
      if (l && l.getTextInfo) {
        const ti = l.getTextInfo();
        if (ti && ti.direction) return ti.direction;
      }
    } catch (e) {
    }
    const rtlLngs = ["ar", "shu", "sqr", "ssh", "xaa", "yhd", "yud", "aao", "abh", "abv", "acm", "acq", "acw", "acx", "acy", "adf", "ads", "aeb", "aec", "afb", "ajp", "apc", "apd", "arb", "arq", "ars", "ary", "arz", "auz", "avl", "ayh", "ayl", "ayn", "ayp", "bbz", "pga", "he", "iw", "ps", "pbt", "pbu", "pst", "prp", "prd", "ug", "ur", "ydd", "yds", "yih", "ji", "yi", "hbo", "men", "xmn", "fa", "jpr", "peo", "pes", "prs", "dv", "sam", "ckb"];
    const languageUtils = this.services?.languageUtils || new LanguageUtil(get());
    if (lng.toLowerCase().indexOf("-latn") > 1) return "ltr";
    return rtlLngs.includes(languageUtils.getLanguagePartFromCode(lng)) || lng.toLowerCase().indexOf("-arab") > 1 ? "rtl" : "ltr";
  }
  static createInstance(options = {}, callback) {
    const instance2 = new _I18n(options, callback);
    instance2.createInstance = _I18n.createInstance;
    return instance2;
  }
  cloneInstance(options = {}, callback = noop) {
    const forkResourceStore = options.forkResourceStore;
    if (forkResourceStore) delete options.forkResourceStore;
    const mergedOptions = {
      ...this.options,
      ...options,
      ...{
        isClone: true
      }
    };
    const clone = new _I18n(mergedOptions);
    if (options.debug !== void 0 || options.prefix !== void 0) {
      clone.logger = clone.logger.clone(options);
    }
    const membersToCopy = ["store", "services", "language"];
    membersToCopy.forEach((m) => {
      clone[m] = this[m];
    });
    clone.services = {
      ...this.services
    };
    clone.services.utils = {
      hasLoadedNamespace: clone.hasLoadedNamespace.bind(clone)
    };
    if (forkResourceStore) {
      const clonedData = Object.keys(this.store.data).reduce((prev, l) => {
        prev[l] = {
          ...this.store.data[l]
        };
        prev[l] = Object.keys(prev[l]).reduce((acc, n) => {
          acc[n] = {
            ...prev[l][n]
          };
          return acc;
        }, prev[l]);
        return prev;
      }, {});
      clone.store = new ResourceStore(clonedData, mergedOptions);
      clone.services.resourceStore = clone.store;
    }
    if (options.interpolation) {
      const defOpts = get();
      const mergedInterpolation = {
        ...defOpts.interpolation,
        ...this.options.interpolation,
        ...options.interpolation
      };
      const mergedForInterpolator = {
        ...mergedOptions,
        interpolation: mergedInterpolation
      };
      clone.services.interpolator = new Interpolator(mergedForInterpolator);
    }
    clone.translator = new Translator(clone.services, mergedOptions);
    clone.translator.on("*", (event, ...args) => {
      clone.emit(event, ...args);
    });
    clone.init(mergedOptions, callback);
    clone.translator.options = mergedOptions;
    clone.translator.backendConnector.services.utils = {
      hasLoadedNamespace: clone.hasLoadedNamespace.bind(clone)
    };
    return clone;
  }
  toJSON() {
    return {
      options: this.options,
      store: this.store,
      language: this.language,
      languages: this.languages,
      resolvedLanguage: this.resolvedLanguage
    };
  }
};
var instance = I18n.createInstance();
var createInstance = instance.createInstance;
var dir = instance.dir;
var init = instance.init;
var loadResources = instance.loadResources;
var reloadResources = instance.reloadResources;
var use = instance.use;
var changeLanguage = instance.changeLanguage;
var getFixedT = instance.getFixedT;
var t = instance.t;
var exists = instance.exists;
var setDefaultNamespace = instance.setDefaultNamespace;
var hasLoadedNamespace = instance.hasLoadedNamespace;
var loadNamespaces = instance.loadNamespaces;
var loadLanguages = instance.loadLanguages;

// node_modules/react-i18next/dist/es/Trans.js
var import_react3 = __toESM(require_react(), 1);

// node_modules/react-i18next/dist/es/TransWithoutContext.js
var import_react = __toESM(require_react(), 1);
var import_html_parse_stringify = __toESM(require_html_parse_stringify(), 1);

// node_modules/react-i18next/dist/es/utils.js
var warn = (i18n, code, msg, rest) => {
  const args = [msg, {
    code,
    ...rest || {}
  }];
  if (i18n?.services?.logger?.forward) {
    return i18n.services.logger.forward(args, "warn", "react-i18next::", true);
  }
  if (isString2(args[0])) args[0] = `react-i18next:: ${args[0]}`;
  if (i18n?.services?.logger?.warn) {
    i18n.services.logger.warn(...args);
  } else if (console?.warn) {
    console.warn(...args);
  }
};
var alreadyWarned = {};
var warnOnce = (i18n, code, msg, rest) => {
  if (isString2(msg) && alreadyWarned[msg]) return;
  if (isString2(msg)) alreadyWarned[msg] = /* @__PURE__ */ new Date();
  warn(i18n, code, msg, rest);
};
var isString2 = (obj) => typeof obj === "string";

// node_modules/react-i18next/dist/es/unescape.js
var matchHtmlEntity = /&(?:amp|#38|lt|#60|gt|#62|apos|#39|quot|#34|nbsp|#160|copy|#169|reg|#174|hellip|#8230|#x2F|#47);/g;
var htmlEntities = {
  "&amp;": "&",
  "&#38;": "&",
  "&lt;": "<",
  "&#60;": "<",
  "&gt;": ">",
  "&#62;": ">",
  "&apos;": "'",
  "&#39;": "'",
  "&quot;": '"',
  "&#34;": '"',
  "&nbsp;": " ",
  "&#160;": " ",
  "&copy;": "\xA9",
  "&#169;": "\xA9",
  "&reg;": "\xAE",
  "&#174;": "\xAE",
  "&hellip;": "\u2026",
  "&#8230;": "\u2026",
  "&#x2F;": "/",
  "&#47;": "/"
};
var unescapeHtmlEntity = (m) => htmlEntities[m];
var unescape = (text) => text.replace(matchHtmlEntity, unescapeHtmlEntity);

// node_modules/react-i18next/dist/es/defaults.js
var defaultOptions = {
  bindI18n: "languageChanged",
  bindI18nStore: "",
  transEmptyNodeValue: "",
  transSupportBasicHtmlNodes: true,
  transWrapTextNodes: "",
  transKeepBasicHtmlNodesFor: ["br", "strong", "i", "p"],
  useSuspense: true,
  unescape,
  transDefaultProps: void 0
};
var setDefaults = (options = {}) => {
  defaultOptions = {
    ...defaultOptions,
    ...options
  };
};

// node_modules/react-i18next/dist/es/i18nInstance.js
var i18nInstance;
var setI18n = (instance2) => {
  i18nInstance = instance2;
};
var getI18n = () => i18nInstance;

// node_modules/react-i18next/dist/es/context.js
var import_react2 = __toESM(require_react(), 1);

// node_modules/react-i18next/dist/es/initReactI18next.js
var initReactI18next = {
  type: "3rdParty",
  init(instance2) {
    setDefaults(instance2.options.react);
    setI18n(instance2);
  }
};

// node_modules/react-i18next/dist/es/context.js
var I18nContext = (0, import_react2.createContext)();

// node_modules/react-i18next/dist/es/IcuTrans.js
var import_react6 = __toESM(require_react(), 1);

// node_modules/react-i18next/dist/es/IcuTransWithoutContext.js
var import_react5 = __toESM(require_react(), 1);

// node_modules/react-i18next/dist/es/IcuTransUtils/TranslationParserError.js
var TranslationParserError = class _TranslationParserError extends Error {
  constructor(message, position, translationString) {
    super(message);
    this.name = "TranslationParserError";
    this.position = position;
    this.translationString = translationString;
    if (Error.captureStackTrace) {
      Error.captureStackTrace(this, _TranslationParserError);
    }
  }
};

// node_modules/react-i18next/dist/es/IcuTransUtils/htmlEntityDecoder.js
var commonEntities = {
  "&nbsp;": "\xA0",
  "&amp;": "&",
  "&lt;": "<",
  "&gt;": ">",
  "&quot;": '"',
  "&apos;": "'",
  "&copy;": "\xA9",
  "&reg;": "\xAE",
  "&trade;": "\u2122",
  "&hellip;": "\u2026",
  "&ndash;": "\u2013",
  "&mdash;": "\u2014",
  "&lsquo;": "\u2018",
  "&rsquo;": "\u2019",
  "&sbquo;": "\u201A",
  "&ldquo;": "\u201C",
  "&rdquo;": "\u201D",
  "&bdquo;": "\u201E",
  "&dagger;": "\u2020",
  "&Dagger;": "\u2021",
  "&bull;": "\u2022",
  "&prime;": "\u2032",
  "&Prime;": "\u2033",
  "&lsaquo;": "\u2039",
  "&rsaquo;": "\u203A",
  "&sect;": "\xA7",
  "&para;": "\xB6",
  "&middot;": "\xB7",
  "&ensp;": "\u2002",
  "&emsp;": "\u2003",
  "&thinsp;": "\u2009",
  "&euro;": "\u20AC",
  "&pound;": "\xA3",
  "&yen;": "\xA5",
  "&cent;": "\xA2",
  "&curren;": "\xA4",
  "&times;": "\xD7",
  "&divide;": "\xF7",
  "&minus;": "\u2212",
  "&plusmn;": "\xB1",
  "&ne;": "\u2260",
  "&le;": "\u2264",
  "&ge;": "\u2265",
  "&asymp;": "\u2248",
  "&equiv;": "\u2261",
  "&infin;": "\u221E",
  "&int;": "\u222B",
  "&sum;": "\u2211",
  "&prod;": "\u220F",
  "&radic;": "\u221A",
  "&part;": "\u2202",
  "&permil;": "\u2030",
  "&deg;": "\xB0",
  "&micro;": "\xB5",
  "&larr;": "\u2190",
  "&uarr;": "\u2191",
  "&rarr;": "\u2192",
  "&darr;": "\u2193",
  "&harr;": "\u2194",
  "&crarr;": "\u21B5",
  "&lArr;": "\u21D0",
  "&uArr;": "\u21D1",
  "&rArr;": "\u21D2",
  "&dArr;": "\u21D3",
  "&hArr;": "\u21D4",
  "&alpha;": "\u03B1",
  "&beta;": "\u03B2",
  "&gamma;": "\u03B3",
  "&delta;": "\u03B4",
  "&epsilon;": "\u03B5",
  "&zeta;": "\u03B6",
  "&eta;": "\u03B7",
  "&theta;": "\u03B8",
  "&iota;": "\u03B9",
  "&kappa;": "\u03BA",
  "&lambda;": "\u03BB",
  "&mu;": "\u03BC",
  "&nu;": "\u03BD",
  "&xi;": "\u03BE",
  "&omicron;": "\u03BF",
  "&pi;": "\u03C0",
  "&rho;": "\u03C1",
  "&sigma;": "\u03C3",
  "&tau;": "\u03C4",
  "&upsilon;": "\u03C5",
  "&phi;": "\u03C6",
  "&chi;": "\u03C7",
  "&psi;": "\u03C8",
  "&omega;": "\u03C9",
  "&Alpha;": "\u0391",
  "&Beta;": "\u0392",
  "&Gamma;": "\u0393",
  "&Delta;": "\u0394",
  "&Epsilon;": "\u0395",
  "&Zeta;": "\u0396",
  "&Eta;": "\u0397",
  "&Theta;": "\u0398",
  "&Iota;": "\u0399",
  "&Kappa;": "\u039A",
  "&Lambda;": "\u039B",
  "&Mu;": "\u039C",
  "&Nu;": "\u039D",
  "&Xi;": "\u039E",
  "&Omicron;": "\u039F",
  "&Pi;": "\u03A0",
  "&Rho;": "\u03A1",
  "&Sigma;": "\u03A3",
  "&Tau;": "\u03A4",
  "&Upsilon;": "\u03A5",
  "&Phi;": "\u03A6",
  "&Chi;": "\u03A7",
  "&Psi;": "\u03A8",
  "&Omega;": "\u03A9",
  "&Agrave;": "\xC0",
  "&Aacute;": "\xC1",
  "&Acirc;": "\xC2",
  "&Atilde;": "\xC3",
  "&Auml;": "\xC4",
  "&Aring;": "\xC5",
  "&AElig;": "\xC6",
  "&Ccedil;": "\xC7",
  "&Egrave;": "\xC8",
  "&Eacute;": "\xC9",
  "&Ecirc;": "\xCA",
  "&Euml;": "\xCB",
  "&Igrave;": "\xCC",
  "&Iacute;": "\xCD",
  "&Icirc;": "\xCE",
  "&Iuml;": "\xCF",
  "&ETH;": "\xD0",
  "&Ntilde;": "\xD1",
  "&Ograve;": "\xD2",
  "&Oacute;": "\xD3",
  "&Ocirc;": "\xD4",
  "&Otilde;": "\xD5",
  "&Ouml;": "\xD6",
  "&Oslash;": "\xD8",
  "&Ugrave;": "\xD9",
  "&Uacute;": "\xDA",
  "&Ucirc;": "\xDB",
  "&Uuml;": "\xDC",
  "&Yacute;": "\xDD",
  "&THORN;": "\xDE",
  "&szlig;": "\xDF",
  "&agrave;": "\xE0",
  "&aacute;": "\xE1",
  "&acirc;": "\xE2",
  "&atilde;": "\xE3",
  "&auml;": "\xE4",
  "&aring;": "\xE5",
  "&aelig;": "\xE6",
  "&ccedil;": "\xE7",
  "&egrave;": "\xE8",
  "&eacute;": "\xE9",
  "&ecirc;": "\xEA",
  "&euml;": "\xEB",
  "&igrave;": "\xEC",
  "&iacute;": "\xED",
  "&icirc;": "\xEE",
  "&iuml;": "\xEF",
  "&eth;": "\xF0",
  "&ntilde;": "\xF1",
  "&ograve;": "\xF2",
  "&oacute;": "\xF3",
  "&ocirc;": "\xF4",
  "&otilde;": "\xF5",
  "&ouml;": "\xF6",
  "&oslash;": "\xF8",
  "&ugrave;": "\xF9",
  "&uacute;": "\xFA",
  "&ucirc;": "\xFB",
  "&uuml;": "\xFC",
  "&yacute;": "\xFD",
  "&thorn;": "\xFE",
  "&yuml;": "\xFF",
  "&iexcl;": "\xA1",
  "&iquest;": "\xBF",
  "&fnof;": "\u0192",
  "&circ;": "\u02C6",
  "&tilde;": "\u02DC",
  "&OElig;": "\u0152",
  "&oelig;": "\u0153",
  "&Scaron;": "\u0160",
  "&scaron;": "\u0161",
  "&Yuml;": "\u0178",
  "&ordf;": "\xAA",
  "&ordm;": "\xBA",
  "&macr;": "\xAF",
  "&acute;": "\xB4",
  "&cedil;": "\xB8",
  "&sup1;": "\xB9",
  "&sup2;": "\xB2",
  "&sup3;": "\xB3",
  "&frac14;": "\xBC",
  "&frac12;": "\xBD",
  "&frac34;": "\xBE",
  "&spades;": "\u2660",
  "&clubs;": "\u2663",
  "&hearts;": "\u2665",
  "&diams;": "\u2666",
  "&loz;": "\u25CA",
  "&oline;": "\u203E",
  "&frasl;": "\u2044",
  "&weierp;": "\u2118",
  "&image;": "\u2111",
  "&real;": "\u211C",
  "&alefsym;": "\u2135"
};
var entityPattern = new RegExp(Object.keys(commonEntities).map((entity) => entity.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")).join("|"), "g");
var decodeHtmlEntities = (text) => text.replace(entityPattern, (match) => commonEntities[match]).replace(/&#(\d+);/g, (_, num) => String.fromCharCode(parseInt(num, 10))).replace(/&#x([0-9a-fA-F]+);/g, (_, hex) => String.fromCharCode(parseInt(hex, 16)));

// node_modules/react-i18next/dist/es/IcuTransUtils/tokenizer.js
var tokenize = (translation) => {
  const tokens = [];
  let position = 0;
  let currentText = "";
  const flushText = () => {
    if (currentText) {
      tokens.push({
        type: "Text",
        value: currentText,
        position: position - currentText.length
      });
      currentText = "";
    }
  };
  while (position < translation.length) {
    const char = translation[position];
    if (char === "<") {
      const tagMatch = translation.slice(position).match(/^<(\d+)>/);
      if (tagMatch) {
        flushText();
        tokens.push({
          type: "TagOpen",
          value: tagMatch[0],
          position,
          tagNumber: parseInt(tagMatch[1], 10)
        });
        position += tagMatch[0].length;
      } else {
        const closeTagMatch = translation.slice(position).match(/^<\/(\d+)>/);
        if (closeTagMatch) {
          flushText();
          tokens.push({
            type: "TagClose",
            value: closeTagMatch[0],
            position,
            tagNumber: parseInt(closeTagMatch[1], 10)
          });
          position += closeTagMatch[0].length;
        } else {
          currentText += char;
          position += 1;
        }
      }
    } else {
      currentText += char;
      position += 1;
    }
  }
  flushText();
  return tokens;
};

// node_modules/react-i18next/dist/es/IcuTransUtils/renderTranslation.js
var import_react4 = __toESM(require_react(), 1);
var renderDeclarationNode = (declaration, children, childDeclarations) => {
  const {
    type,
    props = {}
  } = declaration;
  if (props.children && Array.isArray(props.children) && childDeclarations) {
    const {
      children: _childrenToRemove,
      ...propsWithoutChildren
    } = props;
    return import_react4.default.createElement(type, propsWithoutChildren, ...children);
  }
  if (children.length === 0) {
    return import_react4.default.createElement(type, props);
  }
  if (children.length === 1) {
    return import_react4.default.createElement(type, props, children[0]);
  }
  return import_react4.default.createElement(type, props, ...children);
};
var renderTranslation = (translation, declarations = []) => {
  if (!translation) {
    return [];
  }
  const tokens = tokenize(translation);
  const result = [];
  const stack = [];
  const literalTagNumbers = /* @__PURE__ */ new Set();
  const getCurrentDeclarations = () => {
    if (stack.length === 0) {
      return declarations;
    }
    const parentFrame = stack[stack.length - 1];
    if (parentFrame.declaration.props?.children && Array.isArray(parentFrame.declaration.props.children)) {
      return parentFrame.declaration.props.children;
    }
    return parentFrame.declarations;
  };
  tokens.forEach((token) => {
    switch (token.type) {
      case "Text":
        {
          const decoded = decodeHtmlEntities(token.value);
          const targetArray = stack.length > 0 ? stack[stack.length - 1].children : result;
          targetArray.push(decoded);
        }
        break;
      case "TagOpen":
        {
          const {
            tagNumber
          } = token;
          const currentDeclarations = getCurrentDeclarations();
          const declaration = currentDeclarations[tagNumber];
          if (!declaration) {
            literalTagNumbers.add(tagNumber);
            const literalText = `<${tagNumber}>`;
            const targetArray = stack.length > 0 ? stack[stack.length - 1].children : result;
            targetArray.push(literalText);
            break;
          }
          stack.push({
            tagNumber,
            children: [],
            position: token.position,
            declaration,
            declarations: currentDeclarations
          });
        }
        break;
      case "TagClose":
        {
          const {
            tagNumber
          } = token;
          if (literalTagNumbers.has(tagNumber)) {
            const literalText = `</${tagNumber}>`;
            const literalTargetArray = stack.length > 0 ? stack[stack.length - 1].children : result;
            literalTargetArray.push(literalText);
            literalTagNumbers.delete(tagNumber);
            break;
          }
          if (stack.length === 0) {
            throw new TranslationParserError(`Unexpected closing tag </${tagNumber}> at position ${token.position}`, token.position, translation);
          }
          const frame = stack.pop();
          if (frame.tagNumber !== tagNumber) {
            throw new TranslationParserError(`Mismatched tags: expected </${frame.tagNumber}> but got </${tagNumber}> at position ${token.position}`, token.position, translation);
          }
          const element = renderDeclarationNode(frame.declaration, frame.children, frame.declarations);
          const elementTargetArray = stack.length > 0 ? stack[stack.length - 1].children : result;
          elementTargetArray.push(element);
        }
        break;
    }
  });
  if (stack.length > 0) {
    const unclosed = stack[stack.length - 1];
    throw new TranslationParserError(`Unclosed tag <${unclosed.tagNumber}> at position ${unclosed.position}`, unclosed.position, translation);
  }
  return result;
};

// node_modules/react-i18next/dist/es/IcuTransWithoutContext.js
function IcuTransWithoutContext({
  i18nKey,
  defaultTranslation,
  content,
  ns,
  values = {},
  i18n: i18nFromProps,
  t: tFromProps
}) {
  const i18n = i18nFromProps || getI18n();
  if (!i18n) {
    warnOnce(i18n, "NO_I18NEXT_INSTANCE", `IcuTrans: You need to pass in an i18next instance using i18nextReactModule`, {
      i18nKey
    });
    return import_react5.default.createElement(import_react5.default.Fragment, {}, defaultTranslation);
  }
  const t2 = tFromProps || i18n.t?.bind(i18n) || ((k) => k);
  let namespaces = ns || t2.ns || i18n.options?.defaultNS;
  namespaces = isString2(namespaces) ? [namespaces] : namespaces || ["translation"];
  let mergedValues = values;
  if (i18n.options?.interpolation?.defaultVariables) {
    mergedValues = values && Object.keys(values).length > 0 ? {
      ...values,
      ...i18n.options.interpolation.defaultVariables
    } : {
      ...i18n.options.interpolation.defaultVariables
    };
  }
  const translation = t2(i18nKey, {
    defaultValue: defaultTranslation,
    ...mergedValues,
    ns: namespaces
  });
  try {
    const rendered = renderTranslation(translation, content);
    return import_react5.default.createElement(import_react5.default.Fragment, {}, ...rendered);
  } catch (error) {
    warn(i18n, "ICU_TRANS_RENDER_ERROR", `IcuTrans component error for key "${i18nKey}": ${error.message}`, {
      i18nKey,
      error
    });
    return import_react5.default.createElement(import_react5.default.Fragment, {}, translation);
  }
}
IcuTransWithoutContext.displayName = "IcuTransWithoutContext";

// node_modules/react-i18next/dist/es/IcuTrans.js
function IcuTrans({
  i18nKey,
  defaultTranslation,
  content,
  ns,
  values = {},
  i18n: i18nFromProps,
  t: tFromProps
}) {
  const {
    i18n: i18nFromContext,
    defaultNS: defaultNSFromContext
  } = (0, import_react6.useContext)(I18nContext) || {};
  const i18n = i18nFromProps || i18nFromContext || getI18n();
  const t2 = tFromProps || i18n?.t.bind(i18n);
  return IcuTransWithoutContext({
    i18nKey,
    defaultTranslation,
    content,
    ns: ns || t2?.ns || defaultNSFromContext || i18n?.options?.defaultNS,
    values,
    i18n,
    t: tFromProps
  });
}
IcuTrans.displayName = "IcuTrans";

// node_modules/react-i18next/dist/es/useTranslation.js
var import_react7 = __toESM(require_react(), 1);
var import_shim = __toESM(require_shim(), 1);

// node_modules/react-i18next/dist/es/withTranslation.js
var import_react8 = __toESM(require_react(), 1);

// node_modules/react-i18next/dist/es/I18nextProvider.js
var import_react9 = __toESM(require_react(), 1);

// node_modules/react-i18next/dist/es/withSSR.js
var import_react11 = __toESM(require_react(), 1);

// node_modules/react-i18next/dist/es/useSSR.js
var import_react10 = __toESM(require_react(), 1);

// node_modules/i18next-http-backend/esm/index.js
var arr = [];
arr.forEach;
arr.slice;
var UNSAFE_KEYS$1 = [
  "__proto__",
  "constructor",
  "prototype"
];
function isSafeUrlSegmentBase(v) {
  if (typeof v !== "string") return false;
  if (v.length === 0 || v.length > 128) return false;
  if (UNSAFE_KEYS$1.indexOf(v) > -1) return false;
  if (v.indexOf("..") > -1) return false;
  if (v.indexOf("\\") > -1) return false;
  if (/[?#%\s@]/.test(v)) return false;
  if (/[\x00-\x1F\x7F]/.test(v)) return false;
  return true;
}
function isSafeLangUrlSegment(v) {
  if (!isSafeUrlSegmentBase(v)) return false;
  if (v.indexOf("/") > -1) return false;
  return true;
}
function isSafeNsUrlSegment(v) {
  return isSafeUrlSegmentBase(v);
}
var SAFETY_CHECK_BY_KEY = {
  lng: isSafeLangUrlSegment,
  ns: isSafeNsUrlSegment
};
function sanitizeLogValue(v) {
  if (typeof v !== "string") return v;
  return v.replace(/[\r\n\x00-\x1F\x7F]/g, " ");
}
function redactUrlCredentials(u) {
  if (typeof u !== "string" || u.length === 0) return u;
  try {
    const parsed = new URL(u);
    if (parsed.username || parsed.password) {
      parsed.username = "";
      parsed.password = "";
      return parsed.toString();
    }
    return u;
  } catch (e) {
    return u.replace(/(\/\/)[^/@\s]+@/g, "$1");
  }
}
function hasXMLHttpRequest() {
  return typeof XMLHttpRequest === "function" || typeof XMLHttpRequest === "object";
}
function isPromise(maybePromise) {
  return !!maybePromise && typeof maybePromise.then === "function";
}
function makePromise(maybePromise) {
  if (isPromise(maybePromise)) return maybePromise;
  return Promise.resolve(maybePromise);
}
var interpolationRegexp = /\{\{(.+?)\}\}/g;
function interpolateUrl(str, data) {
  let unsafe = false;
  const result = str.replace(interpolationRegexp, (match, key) => {
    const k = key.trim();
    if (UNSAFE_KEYS$1.indexOf(k) > -1) return match;
    const value = data[k];
    if (value == null) return match;
    const check = SAFETY_CHECK_BY_KEY[k] || isSafeLangUrlSegment;
    const segments = String(value).split("+");
    for (const seg of segments) if (!check(seg)) {
      unsafe = true;
      return match;
    }
    return segments.join("+");
  });
  return unsafe ? null : result;
}
var g = typeof globalThis !== "undefined" ? globalThis : typeof global !== "undefined" ? global : typeof window !== "undefined" ? window : void 0;
var fetchApi;
if (typeof fetch === "function") fetchApi = fetch;
else if (g && typeof g.fetch === "function") fetchApi = g.fetch;
var XmlHttpRequestApi = hasXMLHttpRequest() && g ? g.XMLHttpRequest : void 0;
var ActiveXObjectApi = typeof ActiveXObject === "function" && g ? g.ActiveXObject : void 0;
var UNSAFE_KEYS = [
  "__proto__",
  "constructor",
  "prototype"
];
var addQueryString = (url, params) => {
  if (params && typeof params === "object") {
    let queryString = "";
    for (const paramName of Object.keys(params)) {
      if (UNSAFE_KEYS.indexOf(paramName) > -1) continue;
      queryString += "&" + encodeURIComponent(paramName) + "=" + encodeURIComponent(params[paramName]);
    }
    if (!queryString) return url;
    url = url + (url.indexOf("?") !== -1 ? "&" : "?") + queryString.slice(1);
  }
  return url;
};
var fetchIt = (url, fetchOptions, callback, altFetch) => {
  const resolver = (response) => {
    if (!response.ok) return callback(response.statusText || "Error", { status: response.status });
    response.text().then((data) => {
      callback(null, {
        status: response.status,
        data
      });
    }).catch(callback);
  };
  if (altFetch) {
    const altResponse = altFetch(url, fetchOptions);
    if (altResponse instanceof Promise) {
      altResponse.then(resolver).catch(callback);
      return;
    }
  }
  if (typeof fetch === "function") fetch(url, fetchOptions).then(resolver).catch(callback);
  else fetchApi(url, fetchOptions).then(resolver).catch(callback);
};
var requestWithFetch = (options, url, payload, callback) => {
  if (options.queryStringParams) url = addQueryString(url, options.queryStringParams);
  const headers = { ...typeof options.customHeaders === "function" ? options.customHeaders() : options.customHeaders };
  if (typeof window === "undefined" && typeof global !== "undefined" && typeof global.process !== "undefined" && global.process.versions && global.process.versions.node) headers["User-Agent"] = `i18next-http-backend (node/${global.process.version}; ${global.process.platform} ${global.process.arch})`;
  if (payload) headers["Content-Type"] = "application/json";
  const reqOptions = typeof options.requestOptions === "function" ? options.requestOptions(payload) : options.requestOptions;
  const fetchOptions = {
    method: payload ? "POST" : "GET",
    body: payload ? options.stringify(payload) : void 0,
    headers,
    ...options._omitFetchOptions ? {} : reqOptions
  };
  const altFetch = typeof options.alternateFetch === "function" && options.alternateFetch.length >= 1 ? options.alternateFetch : void 0;
  try {
    fetchIt(url, fetchOptions, callback, altFetch);
  } catch (e) {
    if (!reqOptions || Object.keys(reqOptions).length === 0 || !e.message || e.message.indexOf("not implemented") < 0) return callback(e);
    try {
      Object.keys(reqOptions).forEach((opt) => {
        delete fetchOptions[opt];
      });
      fetchIt(url, fetchOptions, callback, altFetch);
      options._omitFetchOptions = true;
    } catch (err) {
      callback(err);
    }
  }
};
var requestWithXmlHttpRequest = (options, url, payload, callback) => {
  if (payload && typeof payload === "object") payload = addQueryString("", payload).slice(1);
  if (options.queryStringParams) url = addQueryString(url, options.queryStringParams);
  try {
    const x = XmlHttpRequestApi ? new XmlHttpRequestApi() : new ActiveXObjectApi("MSXML2.XMLHTTP.3.0");
    x.open(payload ? "POST" : "GET", url, 1);
    if (!options.crossDomain) x.setRequestHeader("X-Requested-With", "XMLHttpRequest");
    x.withCredentials = !!options.withCredentials;
    if (payload) x.setRequestHeader("Content-Type", "application/x-www-form-urlencoded");
    if (x.overrideMimeType) x.overrideMimeType("application/json");
    let h = options.customHeaders;
    h = typeof h === "function" ? h() : h;
    if (h) for (const i of Object.keys(h)) {
      if (UNSAFE_KEYS.indexOf(i) > -1) continue;
      x.setRequestHeader(i, h[i]);
    }
    x.onreadystatechange = () => {
      x.readyState > 3 && callback(x.status >= 400 ? x.statusText : null, {
        status: x.status,
        data: x.responseText
      });
    };
    x.send(payload);
  } catch (e) {
    console && console.log(e);
  }
};
var request = (options, url, payload, callback) => {
  if (typeof payload === "function") {
    callback = payload;
    payload = void 0;
  }
  callback = callback || (() => {
  });
  if (fetchApi && url.indexOf("file:") !== 0) return requestWithFetch(options, url, payload, callback);
  if (hasXMLHttpRequest() || typeof ActiveXObject === "function") return requestWithXmlHttpRequest(options, url, payload, callback);
  callback(/* @__PURE__ */ new Error("No fetch and no xhr implementation found!"));
};
var getDefaults2 = () => {
  return {
    loadPath: "/locales/{{lng}}/{{ns}}.json",
    addPath: "/locales/add/{{lng}}/{{ns}}",
    parse: (data) => JSON.parse(data),
    stringify: JSON.stringify,
    parsePayload: (namespace, key, fallbackValue) => ({ [key]: fallbackValue || "" }),
    parseLoadPayload: (languages, namespaces) => void 0,
    request,
    reloadInterval: typeof window !== "undefined" ? false : 3600 * 1e3,
    customHeaders: {},
    queryStringParams: {},
    crossDomain: false,
    withCredentials: false,
    overrideMimeType: false,
    requestOptions: {
      mode: "cors",
      credentials: "same-origin",
      cache: "default"
    }
  };
};
var Backend = class {
  constructor(services, options = {}, allOptions = {}) {
    this.services = services;
    this.options = options;
    this.allOptions = allOptions;
    this.type = "backend";
    this.init(services, options, allOptions);
  }
  init(services, options = {}, allOptions = {}) {
    this.services = services;
    this.options = {
      ...getDefaults2(),
      ...this.options || {},
      ...options
    };
    this.allOptions = allOptions;
    if (this.services && this.options.reloadInterval) {
      const timer = setInterval(() => this.reload(), this.options.reloadInterval);
      if (typeof timer === "object" && typeof timer.unref === "function") timer.unref();
    }
  }
  readMulti(languages, namespaces, callback) {
    this._readAny(languages, languages, namespaces, namespaces, callback);
  }
  read(language, namespace, callback) {
    this._readAny([language], language, [namespace], namespace, callback);
  }
  _readAny(languages, loadUrlLanguages, namespaces, loadUrlNamespaces, callback) {
    let loadPath = this.options.loadPath;
    if (typeof this.options.loadPath === "function") loadPath = this.options.loadPath(languages, namespaces);
    loadPath = makePromise(loadPath);
    loadPath.then((resolvedLoadPath) => {
      if (!resolvedLoadPath) return callback(null, {});
      const url = interpolateUrl(resolvedLoadPath, {
        lng: languages.join("+"),
        ns: namespaces.join("+")
      });
      if (url == null) {
        const safeLngs = languages.map(sanitizeLogValue).join(", ");
        const safeNss = namespaces.map(sanitizeLogValue).join(", ");
        return callback(/* @__PURE__ */ new Error("i18next-http-backend: unsafe lng/ns value \u2014 refusing to build request URL for languages=[" + safeLngs + "] namespaces=[" + safeNss + "]"), false);
      }
      this.loadUrl(url, callback, loadUrlLanguages, loadUrlNamespaces);
    });
  }
  loadUrl(url, callback, languages, namespaces) {
    const lng = typeof languages === "string" ? [languages] : languages;
    const ns = typeof namespaces === "string" ? [namespaces] : namespaces;
    const payload = this.options.parseLoadPayload(lng, ns);
    const safeUrl = sanitizeLogValue(redactUrlCredentials(url));
    this.options.request(this.options, url, payload, (err, res) => {
      if (res && (res.status >= 500 && res.status < 600 || !res.status)) return callback("failed loading " + safeUrl + "; status code: " + res.status, true);
      if (res && res.status >= 400 && res.status < 500) return callback("failed loading " + safeUrl + "; status code: " + res.status, false);
      if (!res && err && err.message) {
        const errorMessage = err.message.toLowerCase();
        if ([
          "failed",
          "fetch",
          "network",
          "load"
        ].find((term) => errorMessage.indexOf(term) > -1)) return callback("failed loading " + safeUrl + ": " + sanitizeLogValue(err.message), true);
      }
      if (err) return callback(err, false);
      let ret, parseErr;
      try {
        if (typeof res.data === "string") ret = this.options.parse(res.data, languages, namespaces);
        else ret = res.data;
      } catch (e) {
        parseErr = "failed parsing " + safeUrl + " to json";
      }
      if (parseErr) return callback(parseErr, false);
      callback(null, ret);
    });
  }
  create(languages, namespace, key, fallbackValue, callback) {
    if (!this.options.addPath) return;
    if (typeof languages === "string") languages = [languages];
    const payload = this.options.parsePayload(namespace, key, fallbackValue);
    let finished = 0;
    const dataArray = [];
    const resArray = [];
    languages.forEach((lng) => {
      let addPath = this.options.addPath;
      if (typeof this.options.addPath === "function") addPath = this.options.addPath(lng, namespace);
      const url = interpolateUrl(addPath, {
        lng,
        ns: namespace
      });
      if (url == null) {
        finished += 1;
        if (callback && finished === languages.length) callback(dataArray, resArray);
        return;
      }
      this.options.request(this.options, url, payload, (data, res) => {
        finished += 1;
        dataArray.push(data);
        resArray.push(res);
        if (finished === languages.length) {
          if (typeof callback === "function") callback(dataArray, resArray);
        }
      });
    });
  }
  reload() {
    const { backendConnector, languageUtils, logger } = this.services;
    const currentLanguage = backendConnector.language;
    if (currentLanguage && currentLanguage.toLowerCase() === "cimode") return;
    const toLoad = [];
    const append = (lng) => {
      languageUtils.toResolveHierarchy(lng).forEach((l) => {
        if (toLoad.indexOf(l) < 0) toLoad.push(l);
      });
    };
    append(currentLanguage);
    if (this.allOptions.preload) this.allOptions.preload.forEach((l) => append(l));
    toLoad.forEach((lng) => {
      this.allOptions.ns.forEach((ns) => {
        backendConnector.read(lng, ns, "read", null, null, (err, data) => {
          if (err) logger.warn(`loading namespace ${ns} for language ${lng} failed`, err);
          if (!err && data) logger.log(`loaded namespace ${ns} for language ${lng}`, data);
          backendConnector.loaded(`${lng}|${ns}`, err, data);
        });
      });
    });
  }
};
Backend.type = "backend";

// node_modules/i18next-browser-languagedetector/dist/esm/i18nextBrowserLanguageDetector.js
var {
  slice,
  forEach
} = [];
function defaults(obj) {
  forEach.call(slice.call(arguments, 1), (source) => {
    if (source) {
      for (const prop in source) {
        if (obj[prop] === void 0) obj[prop] = source[prop];
      }
    }
  });
  return obj;
}
function hasXSS(input) {
  if (typeof input !== "string") return false;
  const xssPatterns = [/<\s*script.*?>/i, /<\s*\/\s*script\s*>/i, /<\s*img.*?on\w+\s*=/i, /<\s*\w+\s*on\w+\s*=.*?>/i, /javascript\s*:/i, /vbscript\s*:/i, /expression\s*\(/i, /eval\s*\(/i, /alert\s*\(/i, /document\.cookie/i, /document\.write\s*\(/i, /window\.location/i, /innerHTML/i];
  return xssPatterns.some((pattern) => pattern.test(input));
}
var fieldContentRegExp = /^[\u0009\u0020-\u007e\u0080-\u00ff]+$/;
var serializeCookie = function(name, val) {
  let options = arguments.length > 2 && arguments[2] !== void 0 ? arguments[2] : {
    path: "/"
  };
  const opt = options;
  const value = encodeURIComponent(val);
  let str = `${name}=${value}`;
  if (opt.maxAge > 0) {
    const maxAge = opt.maxAge - 0;
    if (Number.isNaN(maxAge)) throw new Error("maxAge should be a Number");
    str += `; Max-Age=${Math.floor(maxAge)}`;
  }
  if (opt.domain) {
    if (!fieldContentRegExp.test(opt.domain)) {
      throw new TypeError("option domain is invalid");
    }
    str += `; Domain=${opt.domain}`;
  }
  if (opt.path) {
    if (!fieldContentRegExp.test(opt.path)) {
      throw new TypeError("option path is invalid");
    }
    str += `; Path=${opt.path}`;
  }
  if (opt.expires) {
    if (typeof opt.expires.toUTCString !== "function") {
      throw new TypeError("option expires is invalid");
    }
    str += `; Expires=${opt.expires.toUTCString()}`;
  }
  if (opt.httpOnly) str += "; HttpOnly";
  if (opt.secure) str += "; Secure";
  if (opt.sameSite) {
    const sameSite = typeof opt.sameSite === "string" ? opt.sameSite.toLowerCase() : opt.sameSite;
    switch (sameSite) {
      case true:
        str += "; SameSite=Strict";
        break;
      case "lax":
        str += "; SameSite=Lax";
        break;
      case "strict":
        str += "; SameSite=Strict";
        break;
      case "none":
        str += "; SameSite=None";
        break;
      default:
        throw new TypeError("option sameSite is invalid");
    }
  }
  if (opt.partitioned) str += "; Partitioned";
  return str;
};
var cookie = {
  create(name, value, minutes, domain) {
    let cookieOptions = arguments.length > 4 && arguments[4] !== void 0 ? arguments[4] : {
      path: "/",
      sameSite: "strict"
    };
    if (minutes) {
      cookieOptions.expires = /* @__PURE__ */ new Date();
      cookieOptions.expires.setTime(cookieOptions.expires.getTime() + minutes * 60 * 1e3);
    }
    if (domain) cookieOptions.domain = domain;
    document.cookie = serializeCookie(name, value, cookieOptions);
  },
  read(name) {
    const nameEQ = `${name}=`;
    const ca = document.cookie.split(";");
    for (let i = 0; i < ca.length; i++) {
      let c = ca[i];
      while (c.charAt(0) === " ") c = c.substring(1, c.length);
      if (c.indexOf(nameEQ) === 0) return c.substring(nameEQ.length, c.length);
    }
    return null;
  },
  remove(name, domain) {
    this.create(name, "", -1, domain);
  }
};
var cookie$1 = {
  name: "cookie",
  // Deconstruct the options object and extract the lookupCookie property
  lookup(_ref) {
    let {
      lookupCookie
    } = _ref;
    if (lookupCookie && typeof document !== "undefined") {
      return cookie.read(lookupCookie) || void 0;
    }
    return void 0;
  },
  // Deconstruct the options object and extract the lookupCookie, cookieMinutes, cookieDomain, and cookieOptions properties
  cacheUserLanguage(lng, _ref2) {
    let {
      lookupCookie,
      cookieMinutes,
      cookieDomain,
      cookieOptions
    } = _ref2;
    if (lookupCookie && typeof document !== "undefined") {
      cookie.create(lookupCookie, lng, cookieMinutes, cookieDomain, cookieOptions);
    }
  }
};
var querystring = {
  name: "querystring",
  // Deconstruct the options object and extract the lookupQuerystring property
  lookup(_ref) {
    let {
      lookupQuerystring
    } = _ref;
    let found;
    if (typeof window !== "undefined") {
      let {
        search
      } = window.location;
      if (!window.location.search && window.location.hash?.indexOf("?") > -1) {
        search = window.location.hash.substring(window.location.hash.indexOf("?"));
      }
      const query = search.substring(1);
      const params = query.split("&");
      for (let i = 0; i < params.length; i++) {
        const pos = params[i].indexOf("=");
        if (pos > 0) {
          const key = params[i].substring(0, pos);
          if (key === lookupQuerystring) {
            found = params[i].substring(pos + 1);
          }
        }
      }
    }
    return found;
  }
};
var hash = {
  name: "hash",
  // Deconstruct the options object and extract the lookupHash property and the lookupFromHashIndex property
  lookup(_ref) {
    let {
      lookupHash,
      lookupFromHashIndex
    } = _ref;
    let found;
    if (typeof window !== "undefined") {
      const {
        hash: hash2
      } = window.location;
      if (hash2 && hash2.length > 2) {
        const query = hash2.substring(1);
        if (lookupHash) {
          const params = query.split("&");
          for (let i = 0; i < params.length; i++) {
            const pos = params[i].indexOf("=");
            if (pos > 0) {
              const key = params[i].substring(0, pos);
              if (key === lookupHash) {
                found = params[i].substring(pos + 1);
              }
            }
          }
        }
        if (found) return found;
        if (!found && lookupFromHashIndex > -1) {
          const language = hash2.match(/\/([a-zA-Z-]*)/g);
          if (!Array.isArray(language)) return void 0;
          const index = typeof lookupFromHashIndex === "number" ? lookupFromHashIndex : 0;
          return language[index]?.replace("/", "");
        }
      }
    }
    return found;
  }
};
var hasLocalStorageSupport = null;
var localStorageAvailable = () => {
  if (hasLocalStorageSupport !== null) return hasLocalStorageSupport;
  try {
    hasLocalStorageSupport = typeof window !== "undefined" && window.localStorage !== null;
    if (!hasLocalStorageSupport) {
      return false;
    }
    const testKey = "i18next.translate.boo";
    window.localStorage.setItem(testKey, "foo");
    window.localStorage.removeItem(testKey);
  } catch (e) {
    hasLocalStorageSupport = false;
  }
  return hasLocalStorageSupport;
};
var localStorage = {
  name: "localStorage",
  // Deconstruct the options object and extract the lookupLocalStorage property
  lookup(_ref) {
    let {
      lookupLocalStorage
    } = _ref;
    if (lookupLocalStorage && localStorageAvailable()) {
      return window.localStorage.getItem(lookupLocalStorage) || void 0;
    }
    return void 0;
  },
  // Deconstruct the options object and extract the lookupLocalStorage property
  cacheUserLanguage(lng, _ref2) {
    let {
      lookupLocalStorage
    } = _ref2;
    if (lookupLocalStorage && localStorageAvailable()) {
      window.localStorage.setItem(lookupLocalStorage, lng);
    }
  }
};
var hasSessionStorageSupport = null;
var sessionStorageAvailable = () => {
  if (hasSessionStorageSupport !== null) return hasSessionStorageSupport;
  try {
    hasSessionStorageSupport = typeof window !== "undefined" && window.sessionStorage !== null;
    if (!hasSessionStorageSupport) {
      return false;
    }
    const testKey = "i18next.translate.boo";
    window.sessionStorage.setItem(testKey, "foo");
    window.sessionStorage.removeItem(testKey);
  } catch (e) {
    hasSessionStorageSupport = false;
  }
  return hasSessionStorageSupport;
};
var sessionStorage = {
  name: "sessionStorage",
  lookup(_ref) {
    let {
      lookupSessionStorage
    } = _ref;
    if (lookupSessionStorage && sessionStorageAvailable()) {
      return window.sessionStorage.getItem(lookupSessionStorage) || void 0;
    }
    return void 0;
  },
  cacheUserLanguage(lng, _ref2) {
    let {
      lookupSessionStorage
    } = _ref2;
    if (lookupSessionStorage && sessionStorageAvailable()) {
      window.sessionStorage.setItem(lookupSessionStorage, lng);
    }
  }
};
var navigator$1 = {
  name: "navigator",
  lookup(options) {
    const found = [];
    if (typeof navigator !== "undefined") {
      const {
        languages,
        userLanguage,
        language
      } = navigator;
      if (languages) {
        for (let i = 0; i < languages.length; i++) {
          found.push(languages[i]);
        }
      }
      if (userLanguage) {
        found.push(userLanguage);
      }
      if (language) {
        found.push(language);
      }
    }
    return found.length > 0 ? found : void 0;
  }
};
var htmlTag = {
  name: "htmlTag",
  // Deconstruct the options object and extract the htmlTag property
  lookup(_ref) {
    let {
      htmlTag: htmlTag2
    } = _ref;
    let found;
    const internalHtmlTag = htmlTag2 || (typeof document !== "undefined" ? document.documentElement : null);
    if (internalHtmlTag && typeof internalHtmlTag.getAttribute === "function") {
      found = internalHtmlTag.getAttribute("lang");
    }
    return found;
  }
};
var path = {
  name: "path",
  // Deconstruct the options object and extract the lookupFromPathIndex property
  lookup(_ref) {
    let {
      lookupFromPathIndex
    } = _ref;
    if (typeof window === "undefined") return void 0;
    const language = window.location.pathname.match(/\/([a-zA-Z-]*)/g);
    if (!Array.isArray(language)) return void 0;
    const index = typeof lookupFromPathIndex === "number" ? lookupFromPathIndex : 0;
    return language[index]?.replace("/", "");
  }
};
var subdomain = {
  name: "subdomain",
  lookup(_ref) {
    let {
      lookupFromSubdomainIndex
    } = _ref;
    const internalLookupFromSubdomainIndex = typeof lookupFromSubdomainIndex === "number" ? lookupFromSubdomainIndex + 1 : 1;
    const language = typeof window !== "undefined" && window.location?.hostname?.match(/^(\w{2,5})\.(([a-z0-9-]{1,63}\.[a-z]{2,6})|localhost)/i);
    if (!language) return void 0;
    return language[internalLookupFromSubdomainIndex];
  }
};
var canCookies = false;
try {
  document.cookie;
  canCookies = true;
} catch (e) {
}
var order = ["querystring", "cookie", "localStorage", "sessionStorage", "navigator", "htmlTag"];
if (!canCookies) order.splice(1, 1);
var getDefaults3 = () => ({
  order,
  lookupQuerystring: "lng",
  lookupCookie: "i18next",
  lookupLocalStorage: "i18nextLng",
  lookupSessionStorage: "i18nextLng",
  // cache user language
  caches: ["localStorage"],
  excludeCacheFor: ["cimode"],
  // cookieMinutes: 10,
  // cookieDomain: 'myDomain'
  convertDetectedLanguage: (l) => l
});
var Browser = class {
  constructor(services) {
    let options = arguments.length > 1 && arguments[1] !== void 0 ? arguments[1] : {};
    this.type = "languageDetector";
    this.detectors = {};
    this.init(services, options);
  }
  init() {
    let services = arguments.length > 0 && arguments[0] !== void 0 ? arguments[0] : {
      languageUtils: {}
    };
    let options = arguments.length > 1 && arguments[1] !== void 0 ? arguments[1] : {};
    let i18nOptions = arguments.length > 2 && arguments[2] !== void 0 ? arguments[2] : {};
    this.services = services;
    this.options = defaults(options, this.options || {}, getDefaults3());
    if (typeof this.options.convertDetectedLanguage === "string" && this.options.convertDetectedLanguage.indexOf("15897") > -1) {
      this.options.convertDetectedLanguage = (l) => l.replace("-", "_");
    }
    if (this.options.lookupFromUrlIndex) this.options.lookupFromPathIndex = this.options.lookupFromUrlIndex;
    this.i18nOptions = i18nOptions;
    this.addDetector(cookie$1);
    this.addDetector(querystring);
    this.addDetector(localStorage);
    this.addDetector(sessionStorage);
    this.addDetector(navigator$1);
    this.addDetector(htmlTag);
    this.addDetector(path);
    this.addDetector(subdomain);
    this.addDetector(hash);
  }
  addDetector(detector) {
    this.detectors[detector.name] = detector;
    return this;
  }
  detect() {
    let detectionOrder = arguments.length > 0 && arguments[0] !== void 0 ? arguments[0] : this.options.order;
    let detected = [];
    detectionOrder.forEach((detectorName) => {
      if (this.detectors[detectorName]) {
        let lookup = this.detectors[detectorName].lookup(this.options);
        if (lookup && typeof lookup === "string") lookup = [lookup];
        if (lookup) detected = detected.concat(lookup);
      }
    });
    detected = detected.filter((d) => d !== void 0 && d !== null && !hasXSS(d)).map((d) => this.options.convertDetectedLanguage(d));
    if (this.services && this.services.languageUtils && this.services.languageUtils.getBestMatchFromCodes) return detected;
    return detected.length > 0 ? detected[0] : null;
  }
  cacheUserLanguage(lng) {
    let caches = arguments.length > 1 && arguments[1] !== void 0 ? arguments[1] : this.options.caches;
    if (!caches) return;
    if (this.options.excludeCacheFor && this.options.excludeCacheFor.indexOf(lng) > -1) return;
    caches.forEach((cacheName) => {
      if (this.detectors[cacheName]) this.detectors[cacheName].cacheUserLanguage(lng, this.options);
    });
  }
};
Browser.type = "languageDetector";

// src/translations/en.json
var en_default = {
  title: "Welcome to WLED wiring designer!",
  dragComponents: "Start by dragging components onto the workspace or load one of example diagramms",
  autosave: {
    restoreTitle: "Autosaved diagram found",
    restoreDescription: "A locally autosaved diagram is available. Do you want to continue it or start a new diagram?",
    savedAt: "Autosaved: {{value}}",
    lastManualSaveAt: "Last manually saved: {{value}}",
    documentFileName: "File name: {{name}}",
    continueButton: "Continue autosave",
    newDiagramButton: "Start new diagram",
    saveFailedTitle: "Autosave failed",
    saveFailedDescription: "The diagram could not be stored locally in this browser."
  },
  componentGroupTypes: {
    controller: "Controller",
    led: "LEDs",
    psu: "Power sources",
    levelshifter: "Level shifter",
    electronics: "Electronics/Parts",
    others: "Other components"
  },
  buttons: {
    rotate: "rotate",
    longer: "larger",
    shorter: "smaller"
  },
  tooltip: {
    deleteWire: "Delete this connection",
    selectColor: "Select color",
    selectWireLength: "Select wire length (physically)",
    selectWireCrossSection: "Select wire cross section (physically)",
    selectWireWidth: "Select wire width (for drawing)",
    selectWireNetwork: "Select whole network",
    clearWireNetwork: "Clear network selection",
    putWireInfoNode: "Add cable info box",
    rerouteWire: "Re-route wire with Pathfinder",
    startConnection: "Start connection",
    closeConnection: "Finish connection",
    rotateLeft: "Rotate left",
    rotateRight: "Rotate right",
    delete: "Delete",
    copy: "Copy",
    enlarge: "Enlarge",
    shorten: "Shorten",
    resizeLength: "Resize length",
    switchFilled: "Filled / border only",
    increaseTextSize: "Increase text size",
    decreaseTextSize: "Decrease text size",
    textSize: "Text size",
    selectFont: "Select font",
    toggleBold: "Toggle bold",
    textAlign: "Text alignment",
    selectMulti: "multiple select",
    deleteSelected: "delete selected",
    componentInfo: "Component info",
    simulatable: "Simulatable",
    switchConnLineType: "change connection type",
    ledSimulationOptions: "LED simulation settings",
    editComponent: "Open component editor"
  },
  ledSimulationOptions: {
    title: "LED simulation",
    recommended: "recommended",
    whyButton: "Why?",
    whyTitle: "Why are there options?",
    whyExplanation: "There are many LED strips on the market. Some share the same product names and may even come from the same manufacturer, but still differ significantly in their electrical properties. For the model, we measured many strips and introduced different options based on that data. If you are not sure which strip you have, start with the recommended settings. You can also calculate with the worst values to check how robust your setup is.",
    unknownOption: "Unknown option. Update this component from the current template.",
    fields: {
      supplyResistance: "Positive path / V+ resistance",
      gndResistance: "Negative path / GND resistance",
      currentCurve: "LED current curve"
    },
    resistance: {
      typical_10mm: {
        name: "Typical 10 mm strip",
        description: "Typical copper path for a 10 mm LED strip: 0.12 Ohm per meter."
      },
      fair_10mm: {
        name: "Fair 10 mm strip",
        description: "Fair copper path for a 10 mm LED strip: 0.14 Ohm per meter."
      },
      typical_12mm_144LPM: {
        name: "Typical 12 mm strip (144 LED/m)",
        description: "Typical copper path for a 12 mm LED strip with 144 LEDs per meter: 0.06 Ohm per meter."
      },
      good_10mm: {
        name: "Good 10 mm strip",
        description: "Better copper path for a 10 mm LED strip: 0.09 Ohm per meter."
      },
      poor_10mm: {
        name: "Poor 10 mm strip",
        description: "Higher-resistance copper path for a weak 10 mm LED strip: 0.24 Ohm per meter."
      },
      medium_10mm: {
        name: "Medium 10 mm strip",
        description: "Medium copper path for a 10 mm LED strip: 0.18 Ohm per meter."
      },
      typical_3mm: {
        name: "Typical 3 mm strip",
        description: "Typical copper path for a 3 mm LED strip: 0.39 Ohm per meter."
      },
      narrow_fcob_path_good: {
        name: "Good narrow FCOB path",
        description: "Good copper path for an FCOB strip (narrow side, shared with the data path): 0.12 Ohm per meter."
      },
      narrow_fcob_path_typical: {
        name: "Typical narrow FCOB path",
        description: "Typical copper path for an FCOB strip (narrow side, shared with the data path): 0.16 Ohm per meter."
      },
      narrow_fcob_path_bad: {
        name: "Poor narrow FCOB path",
        description: "Higher-resistance copper path for an FCOB strip (narrow side, shared with the data path): 0.22 Ohm per meter."
      },
      bright_fcob_path_good: {
        name: "Good high-power FCOB path",
        description: "Good copper path for an FCOB strip (wide, fully used side): 0.06 Ohm per meter."
      },
      bright_fcob_path_typical: {
        name: "Typical high-power FCOB path",
        description: "Typical copper path for an FCOB strip (wide, fully used side): 0.08 Ohm per meter."
      },
      bright_fcob_path_bad: {
        name: "Poor high-power FCOB path",
        description: "Higher-resistance copper path for an FCOB strip (wide, fully used side): 0.20 Ohm per meter."
      }
    },
    currentCurve: {
      ws2814_24v_typical: {
        name: "Typical WS2814 24 V",
        description: "Typical voltage-dependent WS2814 24 V current curve."
      },
      ws2812b_5v_typical: {
        name: "WS2812B 5 V (typical)",
        description: "WS2812B RGB 5 V, 5050 LED size, typical version."
      },
      ws2812b_5v_good: {
        name: "WS2812B 5 V (good)",
        description: "WS2812B RGB 5 V, 5050 LED size, good/new version (improved color stability)."
      },
      ws2812b_eco_5v_typical: {
        name: "WS2812B ECO 5 V (typical)",
        description: "WS2812B RGB ECO 5 V, 5050 LED size, typical version."
      },
      sk6812_5v_typical: {
        name: "SK6812 5 V RGBW (typical)",
        description: "SK6812 RGBW 5 V, 5050 LED size, typical version."
      },
      ws2811_24v_typical: {
        name: "WS2811 24 V (typical)",
        description: "WS2811 RGB 24 V, 5050 LED size, typical version."
      },
      ws2814_12v_typical: {
        name: "WS2814 12 V (typical)",
        description: "WS2812B RGBW 12 V, 5050 LED size, typical version."
      },
      ws28xx_fcob_rgb_24v_720lpm_typical: {
        name: "WS28xx FCOB RGB 24 V, 720 LEDs/m (typical)",
        description: "WS28xx FCOB RGB 24 V, 720 LEDs/m, 20 logical LEDs/m, typical version."
      },
      ws28xx_fcob_rgb_12v_720lpm_typical: {
        name: "WS28xx FCOB RGB 12 V, 720 LEDs/m (typical)",
        description: "WS28xx FCOB RGB 12 V, 720 LEDs/m, 20 logical LEDs/m, typical version."
      },
      ws28xx_fcob_rgbw_24v_784lpm_typical: {
        name: "WS28xx FCOB RGBW 24 V, 784 LEDs/m (typical)",
        description: "WS28xx FCOB RGB 24 V, 784 LEDs/m, 14 logical LEDs/m, typical version."
      },
      sk6812_fcob_rgb_5v_240lpm_typical: {
        name: "SK6812 FCOB RGB 5 V, 240 LEDs/m (typical)",
        description: "SK6812 FCOB RGB 5 V, 240 LEDs/m, 80 logical LEDs/m, typical version."
      },
      apa102_5v_typical: {
        name: "APA102 5 V (typical)",
        description: "APA102 RGB 5 V, 5050 LED size, typical version."
      },
      ws2818_12v_typical: {
        name: "WS2818 12 V (typical)",
        description: "WS2818 RGB 12 V, 5050 LED size, typical version."
      },
      ws2805_12v_typical: {
        name: "WS2805 12 V (typical)",
        description: "WS2805 RGBW 12 V, 5050 LED size, typical version."
      },
      ws2805_24v_typical: {
        name: "WS2805 24 V (typical)",
        description: "WS2805 RGBW 24 V, 5050 LED size, typical version."
      },
      ws2813_5v_typical: {
        name: "WS2813 5 V (typical)",
        description: "WS2813 RGB 5 V, 5050 LED size, typical version."
      },
      ws2815_12v_typical: {
        name: "WS2815 12 V (typical)",
        description: "WS2815 RGB 12 V, 5050 LED size, typical version."
      }
    }
  },
  analogLedSimulationOptions: {
    title: "Analog LED simulation",
    recommended: "recommended",
    resetDefaults: "Reset to defaults",
    whyButton: "Why?",
    whyTitle: "Why are there options?",
    whyExplanation: "Analog LED strips vary in electrical properties depending on manufacturer and batch. The options let you adjust resistance values and LED types to match your specific strip. If unsure, start with the recommended values.",
    fields: {
      supplyResistance: "Supply path resistance (Ohm/m)",
      redResistance: "Red channel resistance (Ohm/m)",
      greenResistance: "Green channel resistance (Ohm/m)",
      blueResistance: "Blue channel resistance (Ohm/m)",
      warmWhiteResistance: "Warm white channel resistance (Ohm/m)",
      whiteResistance: "White channel resistance (Ohm/m)",
      redSeriesResistance: "Red LED series resistor (Ohm)",
      greenSeriesResistance: "Green LED series resistor (Ohm)",
      blueSeriesResistance: "Blue LED series resistor (Ohm)",
      warmWhiteSeriesResistance: "Warm white LED series resistor (Ohm)",
      whiteSeriesResistance: "White LED series resistor (Ohm)",
      redCurrentCurve: "Red LED type",
      greenCurrentCurve: "Green LED type",
      blueCurrentCurve: "Blue LED type",
      warmWhiteCurrentCurve: "Warm white LED type",
      whiteCurrentCurve: "White LED type",
      segmentsPerMeter: "Segments per meter",
      ledsInSeriesPerSegmentAndColor: "LEDs in series per segment"
    },
    currentCurve: {
      white_SMD_LED_2835: {
        name: "White SMD 2835 LED",
        description: "Typical white SMD LED 2.8x3.5 mm size"
      },
      red_SMD_RGBWW_LED_5050: {
        name: "Red SMD in RGBWW 5050 LED",
        description: "Typical red SMD in an RGBWW LED 5x5 mm size"
      },
      green_SMD_RGBWW_LED_5050: {
        name: "Green SMD in RGBWW 5050 LED",
        description: "Typical green SMD 5050 in an RGBWW LED 5x5 mm size"
      },
      blue_SMD_RGBWW_LED_5050: {
        name: "Blue SMD in RGBWW 5050 LED",
        description: "Typical blue SMD 5050 in an RGBWW LED 5x5 mm size"
      },
      white_SMD_RGBWW_LED_5050: {
        name: "White SMD in RGBWW 5050 LED",
        description: "Typical white SMD in an RGBWW LED 5x5 mm size"
      },
      warmWhite_SMD_RGBWW_LED_5050: {
        name: "Warm white SMD in RGBWW 5050 LED",
        description: "Typical warm white SMD 5050 in an RGBWW LED 5x5 mm size"
      }
    }
  },
  componentEditor: {
    title: "Component editor",
    valid: "valid",
    invalid: "invalid",
    actions: {
      new: "New",
      openCore: "Open built-in component",
      openLocal: "Open local draft",
      saveLocal: "Save as draft",
      importJson: "Import JSON",
      exportJson: "Export JSON",
      backToDesigner: "Back to designer",
      saveLocalComponent: "Save as Local Component",
      openLocalComponent: "Open local component",
      addHandle: "Add pin",
      deleteHandle: "Delete pin",
      addField: "Add field",
      deleteField: "Delete field",
      addOption: "Add option",
      addHideCondition: "Add condition",
      addTableRow: "Add row",
      undo: "Undo (Ctrl+Z)",
      redo: "Redo (Ctrl+Shift+Z)",
      addConnection: "Add connection",
      deleteConnection: "Delete connection",
      addSimulationElement: "Add simulation element",
      deleteSimulationElement: "Delete simulation element",
      addSimulationPort: "Add simulation port",
      deleteSimulationPort: "Delete simulation port",
      uploadImage: "Upload image",
      removeEmbeddedImage: "Remove embedded image"
    },
    tabs: {
      basics: "Basics",
      geometry: "Geometry",
      handles: "Pins",
      fields: "Input parameters",
      connections: "Connections",
      simulation: "Simulation settings",
      runtime: "Runtime"
    },
    fields: {
      id: "Component ID",
      version: "Version",
      name: "Name",
      descriptionShort: "Short description",
      description: "Description",
      group: "Group",
      showName: "Show name",
      imageUrl: "Image URL",
      imageUrlHint: "Enter an image URL or upload an image (will be embedded).",
      imageWidth: "Component width (px)",
      imageHeight: "Component height (px)",
      rotation: "Rotation",
      borderWidth: "Border width",
      lengthStep: "Physical length step",
      rotatable: "Rotatable",
      resizableX: "Resizable X",
      resizableY: "Resizable Y",
      noBackgroundImage: "No background image",
      handleId: "Pin ID",
      handleType: "Pin type",
      functions: "Functions",
      vout: "Max. output voltage",
      voutDependency: "Inherit output voltage from",
      relatedToHandle: "Pins forming a logical group (e.g., reference to nearest supply pin for GND pin)",
      borderColor: "Border color",
      borderType: "Border type",
      borderLineWidth: "Border line width",
      borderRadius: "Corner radius",
      borderTypes: {
        solid: "Solid",
        dashed: "Dashed",
        dotted: "Dotted",
        double: "Double",
        none: "None",
        transparent: "Transparent"
      },
      hideConditions: "Hide conditions",
      hideConditionField: "Field",
      hideConditionValues: "Values to hide",
      handleX: "Position X",
      handleY: "Position Y",
      handleWidth: "Pin width",
      handleHeight: "Pin height",
      xalign: "Horizontal align",
      yalign: "Vertical align",
      postype: "Wire start point",
      postypeOptions: {
        centered: "Centered",
        top: "Top",
        bottom: "Bottom",
        left: "Left",
        right: "Right"
      },
      position: "Side",
      positionOptions: {
        left: "Left",
        right: "Right",
        top: "Top",
        bottom: "Bottom"
      },
      fieldId: "Field ID",
      fieldType: "Field type",
      fieldTypes: {
        number: "Number",
        select: "Select"
      },
      fieldValue: "Value",
      fieldMin: "Minimum",
      fieldMax: "Maximum",
      fieldStep: "Step",
      fieldWidth: "Field width",
      unit: "Unit",
      selectedValue: "Selected value",
      optionValue: "Value",
      optionLabel: "Label",
      optionX: "Position X",
      optionY: "Position Y",
      optionImage: "Image",
      tableBy: "Lookup by",
      tableDefault: "Default",
      tableKey: "Key",
      connectionKind: "Connection kind",
      connectionKinds: {
        short: "Short",
        fuse: "Fuse"
      },
      fuseId: "Referenced input field",
      nominalCurrent: "Nominal current (A)",
      nominalCurrentField: "Nominal current field",
      nominalCurrentValue: "Fixed value",
      nominalCurrentFromField: "From field",
      fromHandle: "From pin",
      toHandle: "To pin",
      elementId: "Element ID",
      elementType: "Element type",
      portId: "Port ID",
      portType: "Port type",
      portHandleId: "Pin",
      portPositiveTerminal: "Positive terminal",
      portNegativeTerminal: "Negative terminal",
      applyNodeResizer: "Enable node resizer",
      putToBackground: "Put to background",
      onlyBorder: "Show only border",
      changableColor: "Allow color change",
      color: "Color",
      changableTextColor: "Allow text color change",
      textColor: "Text color",
      infoText: "Info text",
      infoTextSize: "Info text size",
      infoTextFontFamily: "Font family",
      infoTextBold: "Bold info text",
      infoTextAlign: "Text alignment",
      inputFieldsBox: "Input fields box",
      inputFieldsBoxBorderType: "Border type",
      inputFieldsBoxBorderColor: "Border color",
      inputFieldsBoxBackgroundColor: "Background color",
      noBackgroundImageURL: "No background image (runtime)",
      wireInfoForNodeId: "Wire info node ID",
      correspondingWireSelected: "Highlight corresponding wire",
      ledSimulationOptions: "LED simulation options",
      ledSimulationOptionValues: "LED simulation values"
    },
    tooltips: {
      vout: "Maximum generated output voltage (for outputs).",
      voutDependency: "Output voltage is taken from another pin (e.g., supply input) and is not a fixed value. Mutually exclusive with max. output voltage.",
      toleranceMin: "Min. applied voltage",
      toleranceMax: "Max. applied voltage",
      imax: "Max. continuous current",
      crossSectionAbsolute: "Error limit",
      crossSectionWarning: "Warning limit",
      crossSectionGroup: "Max. allowed cross-section of connected wire",
      repeated: "This pin is repeated per physical segment.",
      repeatAtFirst: "Only repeat pin in the first segment.",
      mustBeConnected: "Must always be connected",
      changeColorAutomatically: "The border color of this pin is taken automatically from the wire.",
      internallyProtected: "This pin is internally protected (e.g., short-circuit proof).",
      controllableBy: "This output is electrically controlled by another pin (e.g., relay output controlled by control input).",
      preferredLineWidth: "Initial line width (px)",
      postype: "Where the wire starts on this pin. 'Centered' starts in the middle, other options start at the edge. Should match the connection output direction.",
      preferredLineDirection: "Connection output direction",
      preferredLineDirections: {
        up: "Upward",
        down: "Downward",
        left: "To the left",
        right: "To the right"
      },
      hideConditions: "Conditions under which this pin is hidden.",
      hide: "Hide field in non-editing mode.",
      showNameIfSelected: "Show field name only when the field is selected.",
      displayName: "Show field name in the component label.",
      customImage: "Use a custom image instead of the default control.",
      nudgeHint: "Move 1 px (hold Shift for 10 px)"
    },
    fieldUi: {
      displayName: "Show name",
      hide: "Hide",
      showNameIfSelected: "Name if selected",
      customImage: "Custom image"
    },
    editorModes: {
      ui: "UI",
      json: "JSON",
      label: "Mode",
      simple: "Simple",
      advanced: "Advanced",
      full: "Full"
    },
    labels: {
      unnamed: "Unnamed",
      terminals: "Terminals",
      parameters: "Parameters",
      simulationPorts: "Ports",
      translations: "Translations",
      done: "Done",
      positionAndSize: "Position and size",
      inputFieldsBox: "Input Fields Box",
      ledSimulationOptions: "Digital LED Simulation Options",
      analogLedSimulationOptions: "Analog LED Simulation Options",
      simulationOptions: "Simulation Options",
      runtimeDisplay: "Display",
      runtimeInfoText: "Info text (only for InfoText component)",
      runtimeLineBox: "Border color (only for drawing element component)",
      runtimeLayout: "Layout",
      runtimeConnection: "Connection (only for WireInfo component)",
      globalJson: "Complete Component JSON",
      handleIdentity: "Identity",
      handleBorder: "Border",
      electricalLimits: "Electrical Limits",
      handleBehavior: "Behavior",
      lineRouting: "Connected connection",
      pinRelations: "Pin relations (electrical)",
      resizableGroup: "For resizable components (e.g. LED strips)",
      hideConditionHint: "The pin is hidden when the selected field has one of the specified values.",
      tableLookup: "Table lookup",
      fieldIdentity: "Field Identity",
      numericRange: "Numeric Range",
      uiOptions: "UI Options",
      connectionLabel: "Connection",
      fuseProperties: "Fuse Properties"
    },
    sections: {
      applyHandles: "Apply pins",
      applyFields: "Apply fields",
      applyConnections: "Apply connections",
      applySimulation: "Apply simulation",
      applyRuntime: "Apply runtime",
      applyGlobalJson: "Apply complete JSON",
      handlesDescription: "Edit the component pins as schema JSON. The validator checks IDs, sizes, functions, hide conditions, and references.",
      fieldsDescription: "Edit number and select fields as schema JSON. Select options may include optional image definitions.",
      connectionsDescription: "Edit internal short and fuse connections as schema JSON.",
      simulationDescription: "Edit the simulation definition as schema JSON, or use null for no simulation data.",
      runtimeDescription: "Edit existing runtime-only UI options as schema JSON, or use null when none are needed."
    },
    handleFunctions: {
      dig_in: "Digital input",
      dig_out: "Digital output",
      dig_clock_in: "Clock input",
      dig_clock_out: "Clock output",
      dig_backup_in: "Backup input",
      dig_backup_out: "Backup output",
      not_connected: "Not connected",
      passive: "Passive",
      an_in: "Analog input",
      an_out: "Analog output",
      rst: "Reset",
      suppl_in: "Supply input",
      suppl_out: "Supply output",
      gnd: "Ground (GND)",
      usb_full: "USB (data+power)",
      usb_power_out: "USB power output",
      suppl_conn: "Supply connection",
      general_conn: "General connection",
      pe_in: "Protective earth in",
      pe_out: "Protective earth out",
      neutral_in: "Neutral in",
      neutral_out: "Neutral out",
      line_in: "Line in",
      line_out: "Line out",
      an_common: "Analog common",
      audio_in: "Audio input",
      audio_out: "Audio output",
      eth: "Ethernet connection",
      rs485_A: "RS-485 line A",
      rs485_B: "RS-485 line B",
      pwm_in_R: "Analog LED PWM red",
      pwm_in_G: "Analog LED PWM green",
      pwm_in_B: "Analog LED PWM blue",
      pwm_in_W: "Analog LED PWM white",
      pwm_in_WW: "Analog LED PWM warm white",
      pwm_out: "PWM output"
    },
    simulationElementTypes: {
      resistor: "Resistor",
      shortBridge: "Short bridge",
      voltageSource: "Voltage source",
      currentSource: "Current source",
      constantPowerSink: "Constant power sink",
      fuse: "Fuse",
      digitalLed: "Digital LED",
      dcdcConverter: "DC/DC converter",
      diode: "Diode",
      analogLed: "Analog LED"
    },
    simulationTerminals: {
      a: "A",
      b: "B",
      positive: "Positive",
      negative: "Negative",
      supplyIn: "V+ in",
      supplyOut: "V+ out",
      gndIn: "GND in",
      gndOut: "GND out",
      inPositive: "In +",
      inNegative: "In -",
      outPositive: "Out +",
      outNegative: "Out -",
      anode: "Anode",
      cathode: "Cathode"
    },
    simulationParameters: {
      resistanceOhm: "Resistance (Ohm)",
      voltageV: "Voltage (V)",
      currentLimitA: "Current limit (A)",
      voltageDropPctAt150Current: "Voltage drop in % at 150% overcurrent",
      currentA: "Current (A)",
      powerW: "Power (W)",
      minVoltageV: "Min. voltage (V)",
      nominalCurrentA: "Nominal current (A)",
      supplyResistanceOhm: "V+ resistance (Ohm)",
      gndResistanceOhm: "GND resistance (Ohm)",
      ledType: "LED type",
      ledsPerMeter: "LEDs per meter",
      physLedsPerLogicLed: "Phys. LEDs per logic LED",
      currentCurve: "Current curve",
      outputVoltageV: "Output voltage (V)",
      efficiency: "Efficiency",
      outputCurrentLimitA: "Output current limit (A)",
      forwardVoltageV: "Forward voltage (V)"
    },
    portTypes: {
      usbPowerPair: "USB power pair"
    },
    preview: {
      title: "Preview",
      selectedHandle: "Selected pin",
      selectHandle: "Select pin",
      nudge: "Move by 1 px"
    },
    validation: {
      title: "Validation",
      noIssues: "No validation issues.",
      severity: "Severity",
      path: "Path",
      message: "Message",
      actions: "Actions",
      navigateUi: "Show in editor",
      navigateJson: "Show in JSON",
      navigationTargetMissing: "The affected entry no longer exists.",
      navigationJsonTargetMissing: "The exact JSON position was not found.",
      severityLevels: {
        error: "Error",
        warning: "Warning"
      },
      issueMessages: {
        schemaVersion: "Only component schemaVersion 1 is supported.",
        componentIdRequired: "Component id is required.",
        componentVersionPositive: "Component version must be a positive integer.",
        displayNameRequired: "Display name is required.",
        descriptionShortRequired: "Short description is required.",
        imageUrlOrAssetRequired: "Image needs either url or assetId.",
        imageSizePositive: "Image width and height must be positive.",
        handleNameRequired: "Pin name is required.",
        handleSizePositive: "Pin width and height must be positive.",
        imaxNonNegative: "Imax must be a non-negative number.",
        maxCrossSectionAbsoluteNonNegative: "maxCrossSectionAbsolute must be a non-negative number.",
        maxCrossSectionWarningNonNegative: "maxCrossSectionWarning must be a non-negative number.",
        maxCrossSectionWarningSmaller: "maxCrossSectionWarning must be smaller than maxCrossSectionAbsolute.",
        fieldNameRequired: "Field name is required.",
        numberFieldMinMax: "Number field min must be smaller than or equal to max.",
        selectedValueExists: "Selected value must exist in options.",
        portTerminalsDifferent: "Port terminals must be different.",
        assetSizeLimit: "Embedded assets are limited to 256 kB.",
        duplicateId: 'Duplicate {{label}} id "{{id}}".',
        idRequired: "{{label}} id is required.",
        unknownComponentGroup: 'Unknown component group "{{value}}".',
        referencedAssetMissing: 'Referenced asset "{{id}}" not found in assets.',
        unknownHandleFunction: 'Unknown pin function "{{value}}".',
        unknownHandle: 'Unknown pin "{{id}}".',
        unknownField: 'Unknown field "{{id}}".',
        unknownSelectField: 'Unknown select field "{{id}}".',
        unknownSimulationPortType: 'Unknown simulation port type "{{value}}".',
        unknownSimulationElementType: 'Unknown simulation element type "{{value}}".'
      }
    },
    messages: {
      savedLocal: "Component draft saved locally.",
      savedLocalComponent: "Local component saved.",
      noDrafts: "No drafts",
      deleteDraftConfirm: "Delete this draft?",
      saveLocalComponentFailed: "Local component could not be saved.",
      saveLocalIdMissing: "Component ID must not be empty.",
      saveLocalIdConflictCore: "A built-in component with this ID already exists.",
      saveLocalIdConflictLocal: "Another local component with this ID already exists.",
      imported: "Component package imported.",
      importFailed: "Component package could not be imported.",
      invalidJson: "Invalid JSON",
      noHandles: "No pins yet. Add one to edit its properties.",
      noFields: "No fields yet. Add one to edit its properties.",
      noOptions: "No options defined. Add one to get started.",
      duplicateValue: "Duplicate value",
      noConnections: "No connections yet. Add one to edit its properties.",
      noSimulationElements: "No simulation elements yet. Add one to edit its properties.",
      noSimulationPorts: "No simulation ports yet.",
      imageUploadFailed: "Failed to upload image.",
      complexRuntimeHint: "Complex runtime options (LED simulation, input fields box) are now in their respective tabs.",
      inputFieldsBoxHint: "Position and styling of the input fields box is configured below.",
      noLedSimulationOptions: "No digital LED simulation options defined.",
      noAnalogLedSimulationOptions: "No analog LED simulation options defined.",
      globalJsonHint: "Edit the complete component definition as JSON. Changes apply to all tabs.",
      assetList: "Assets",
      assetListHint: "All embedded assets in this package. Assets can be referenced by ID from the main image or select option images.",
      noAssets: "No assets. Upload an image to embed it.",
      assetUsedAsMainImage: "Main image",
      deleteAssetConfirm: "Delete this asset? References will be broken.",
      unsavedChangesTitle: "Unsaved changes",
      unsavedChangesConfirm: "You have unsaved changes. Do you want to discard them and load the new component?",
      discardChanges: "Discard changes",
      keepEditing: "Keep editing",
      editSchemas: "Edit schemas",
      ledSimSchemaHint: "Edit the available options per simulation key. Values are option IDs (e.g. 'typical_10mm').",
      analogSimSchemaHint: "Edit the input definitions per simulation key. Kind determines the input type (resistanceOhm, currentCurve, integer, etc.)."
    },
    autosave: {
      title: "Autosaved draft found",
      restore: "Continue",
      discard: "New component",
      componentLabel: "Component",
      savedAt: "Saved at"
    }
  },
  popover: {
    selectWireLength: "Select wire length (physically):",
    selectWireCrossSection: "Select wire cross section (physically):",
    selectWireWidth: "Select wire width (for drawing):",
    startConnection: "Please select the pin/connector to start from:",
    closeConnection: "Please select the pin/connector to finish:"
  },
  select: {
    startConnection: "Select pin / connector",
    closeConnection: "Select pin / connector"
  },
  message: {
    startPinSelected: "Source pin/connector is selected. Now please select the target pin/connector.",
    closePinSelected: "The connection is ready.",
    startPinFirst: "Please first select starting pin/connector!",
    theSamePin: "Starting pin/connector is the same as end pin/connector!",
    compAddSuccess: "Added to the diagramm!",
    loadModelSuccess: "The WLED wiring model is successfully loaded!",
    loadModelSuccessShort: "Success",
    loadingModel: "Loading wiring model from file link ...",
    loadModelError: "The WLED wiring model cannot be loaded. Eventually this link is not valid any more.",
    loadModelErrorShort: "Error",
    loadModelWrongLink: "The link is wrong! Please check it.",
    saveModelSuccess: "Model saved.",
    saveModelDownloadStarted: "Model download started.",
    saveModelError: "The model could not be saved.",
    componentUpdatesApplied: "The updates were applied. Please check this component.",
    componentUpdatesAppliedShort: "Updates applied",
    componentUpdatesAvailableTitle: "Component updates available",
    componentUpdatesAvailableDescription: "{{count}} component(s) in this diagram can be updated to the current template. Update all components now?",
    componentUpdatesApplyAll: "Update all",
    componentUpdatesSkip: "Do not update",
    componentUpdatesAllApplied: "{{count}} component update(s) were applied.",
    componentUpdatesPinGeometryHint: "Some components got new images, and their connection points may have moved slightly. Affected wires are highlighted after the update: please check them and adjust if needed.",
    componentUpdatesSkipRemembered: '"Do not update" is saved in the diagram. You will only be asked again when newer templates are available. You can still update single components in their info with "Update this component".',
    componentUpdatesWiresMovedTitle: "Check wires",
    componentUpdatesWiresMoved: "{{count}} wire(s) are highlighted because their connection point moved. Please check them and adjust if needed.",
    componentUpdatesClearMarks: "Remove highlight",
    componentImportTitle: "Component model",
    componentImportDescription: "The link contains a component model:",
    componentImportQuestion: "Do you want to add this component to your custom components?",
    componentImportAdd: "Add",
    componentImportSuccess: "Component added to custom components.",
    componentImportValidationFailed: "The component model is invalid and was not saved.",
    componentImportSaveFailed: "The component model could not be saved.",
    componentImportConflictTitle: "Component already exists",
    componentImportConflictDescription: 'A custom component with the ID "{{id}}" already exists. Do you want to create a new copy?'
  },
  sidebar: {
    components: {
      title: "Components",
      searchPlaceholder: "Search components...",
      allGroups: "All",
      noResults: "No components found",
      popoverTitle: "Component info",
      addButtonText: "Add to diagramm",
      updateButtonText: "Update this component",
      updatePopoverTitle: "Changes for this component",
      applyUpdatesButtonText: "Apply updates",
      updateExplanation: "This component in the diagram is older than the current component in the app. The following changes can be transferred.",
      noUpdateChanges: "No updates available.",
      updateValueMissing: "Missing",
      updateChangeProperty: "Property",
      updateChangeCurrent: "Current",
      updateChangeTemplate: "Template",
      popoverContent: {
        whereToBuy: "Where to buy?",
        listOfConnections: "List of pins/terminals",
        listOfConnectionsHeading1: "Pin / Terminal",
        listOfConnectionsHeading2: "Description"
      }
    },
    localComponents: {
      title: "Custom Components",
      edit: "Edit",
      delete: "Delete",
      empty: "No local components yet.",
      deleted: "Local component deleted.",
      imported: "Local component imported.",
      importFailed: "Import failed.",
      importFromDiagram: "Import from diagram",
      selectComponentFirst: "Please select exactly one component in the diagram and then click this button again.",
      conflictTitle: "Component already exists",
      conflictDescription: 'A custom component with the ID "{{id}}" already exists. Do you want to create a new copy?',
      createCopy: "Create new copy",
      cancel: "Cancel",
      importSuccess: "Component saved as custom component.",
      copySuccess: "Copy saved as custom component.",
      validationFailed: "The component has validation errors. Please correct them manually in the component editor.",
      saveFailed: "Component could not be saved.",
      share: "Share",
      shareTitle: "Share component",
      shareConfirm: "Generate link",
      shareLink: "Your link to share:",
      shareFailed: "Link could not be generated.",
      shareCopied: "Link copied to clipboard.",
      close: "Close",
      addShared: "Add shared component",
      addSharedTitle: "Add shared component",
      addSharedDescription: "Another user can create a custom component and share it with you. Paste the link or ID they created:",
      addSharedInput: "Paste link or ID",
      addSharedConfirm: "Add",
      addSharedInvalidLink: "Invalid link or ID. Please check your input.",
      addSharedInvalidComponent: "The link does not contain a valid component.",
      addSharedLoadFailed: "Component could not be loaded.",
      addSharedIsDiagram: "The link contains a diagram, not a component."
    },
    check: {
      title: "Check wiring diagramm",
      comingSoon: "Rule-based check will be implemented in next months. Stay tuned!",
      buttonRun: "Check diagram now",
      betaNoticeTitle: "Beta version",
      betaNoticeDescription: "This diagram check is still under development. Issue detection may be incomplete or incorrect.",
      notChecked: "No check has been run yet.",
      noIssuesTitle: "No issues found",
      noIssuesDescription: "The current diagram check did not find any issues.",
      rulesButton: "View rules",
      rulesModalTitle: "Applied check rules",
      rulesModalDescription: "These rules are currently applied when checking the wiring diagram.",
      issueCount: "{{count}} result(s) found",
      recommendation: "Recommendation",
      affectedElements: "Affected elements",
      targetTypes: {
        node: "Component",
        edge: "Wire"
      },
      diagnostics: {
        modeLabel: "Diagnostics mode",
        suppressedTag: "suppressed",
        specificity: "Specificity {{value}}",
        suppressedBy: "Suppressed by: {{ids}}",
        mode: {
          "user-friendly": "Normal",
          diagnostic: "All issues",
          "diagnostic-with-suppression-markers": "All + markers"
        }
      },
      severity: {
        error: "Error",
        warning: "Warning",
        info: "Info"
      },
      classificationLabels: {
        gnd_net_type: "ground",
        suppl_net_type: "DC supply",
        digital_net_type: "digital",
        pwm_net_type: "PWM",
        analog_net_type: "analog",
        audio_net_type: "audio",
        eth_net_type: "Ethernet",
        usb_net_type: "USB",
        rs485_a_net_type: "RS-485 A",
        rs485_b_net_type: "RS-485 B",
        N_net_type: "neutral",
        L_net_type: "line",
        PE_net_type: "protective earth"
      },
      signalLabels: {
        digital: "digital",
        pwm: "PWM",
        analog: "analog",
        audio: "audio",
        usb: "USB"
      },
      analogLedColorLabels: {
        red: "red",
        green: "green",
        blue: "blue",
        white: "white",
        warmWhite: "warm white"
      },
      mainsInputLabels: {
        line: "line",
        neutral: "neutral",
        pe: "PE"
      },
      rulePlaceholders: {
        signal: "signal",
        mainsInput: "mains"
      },
      invalidWireReasons: {
        "missing-node": "component is missing",
        "missing-handle": "pin is missing",
        "hidden-handle": "pin is hidden"
      },
      issues: {
        diagramEmpty: {
          title: "Diagram is empty",
          shortDescription: "There are no components in the diagram yet.",
          description: "The check can only provide technical guidance once components and wires are present in the diagram.",
          recommendation: "Add components first, then run the check again."
        }
      },
      rules: {
        "network-rules": {
          title: "Network rules",
          description: "Checks fundamental issues in component-linked nets.",
          issues: {
            groundMissing: {
              title: "No ground net is connected",
              shortDescription: "GND pins exist, but no connected ground net was found.",
              description: "At least one GND pin exists in the diagram, but none of them is wired. Components with a ground reference need a common ground connection.",
              recommendation: "Connect the GND pins of the involved components together."
            },
            groundMultiple: {
              title: "Multiple separate ground nets",
              shortDescription: "All GND connections must belong to one common ground net.",
              description: "{{count}} separate ground nets were found. Parts of the circuit therefore do not share a common reference.",
              recommendation: "Connect the separate ground nets together."
            },
            mainsLowVoltageMixed: {
              title: "Mains voltage and low voltage are connected",
              shortDescription: "A net connects L/N to low-voltage or signal terminals.",
              description: "The net contains {{classifications}}. Mains voltage must not be connected to GND, DC supply, or signal nets.",
              recommendation: "Keep mains wiring strictly separated from low-voltage and signal wiring."
            },
            peActiveMixed: {
              title: "Protective earth is connected to an active conductor",
              shortDescription: "A PE net is connected to active supply or a signal net.",
              description: "The net contains {{classifications}}. PE must not be connected to L, N, DC supply, or signals.",
              recommendation: "Separate PE from active conductors and signal connections."
            },
            rs485Mixed: {
              title: "RS-485 A and B are connected",
              shortDescription: "A net connects RS-485_A with RS-485_B.",
              description: "The differential RS-485 lines A and B must not be connected to each other.",
              recommendation: "Separate RS485_A and RS485_B into two distinct nets."
            },
            mixedClassifications: {
              title: "Different output types are connected",
              shortDescription: "A net contains multiple net classes.",
              description: "The net contains {{classifications}} at the same time. This means outputs of different types are connected together.",
              recommendation: "Separate the different output types into distinct nets."
            },
            multipleSupplySources: {
              title: "Multiple independent voltage sources are connected",
              shortDescription: "A supply net contains multiple independent voltage sources.",
              description: "The net contains {{count}} independent voltage sources: {{sources}}.",
              recommendation: "Separate the voltage sources or make sure only forwarded outputs share the same net."
            },
            signalSinkWithoutSource: {
              title: "{{signal}} input without source",
              shortDescription: "A {{signal}} input is wired, but the net has no matching source.",
              description: "The net contains {{sinks}}, but no matching {{signal}} output.",
              recommendation: "Connect the input to a matching output or check the pin function of the involved components."
            },
            digitalSignalVoltageMismatch: {
              title: "Digital level does not match",
              shortDescription: "A digital input is driven with an incompatible output voltage.",
              description: "{{input}} allows {{min}} V to {{max}} V, but is connected to incompatible digital outputs: {{sources}}.",
              recommendation: "Use a suitable level shifter or connect the input to a digital output within the allowed voltage range."
            },
            multipleSignalSources: {
              title: "Multiple {{signal}} sources are connected",
              shortDescription: "A {{signal}} net contains multiple outputs.",
              description: "The net connects multiple {{signal}} sources: {{sources}}.",
              recommendation: "Separate the outputs so each signal net has only one source."
            },
            supplyInputWithoutSource: {
              title: "Supply input without voltage source",
              shortDescription: "A supply input is wired, but the net has no voltage source.",
              description: "The net contains supply inputs ({{inputs}}), but no independent suppl_out output.",
              recommendation: "Connect the net to a suitable voltage source."
            },
            supplySourceWithoutConsumer: {
              title: "Supply net without consumer",
              shortDescription: "A supply output is wired, but no supply input is connected.",
              description: "The net contains a voltage source, but no recognizable supply consumer.",
              recommendation: "Check whether the supply should be routed to a component with a supply input."
            },
            supplyVoltageMismatch: {
              title: "Supply voltage does not match",
              shortDescription: "The source voltage does not match all pin tolerances in the supply net.",
              description: "The source provides {{voltage}} V, but at least one connected pin does not allow this voltage range: {{inputs}}.",
              recommendation: "Adjust the supply voltage or separate components with different voltage ranges."
            },
            wireConnectedToHiddenOrMissingHandle: {
              title: "Wire points to a missing pin",
              shortDescription: "A wire ends at a missing or hidden pin.",
              description: "Wire {{wire}} cannot electrically reach pin {{handle}} on the {{side}} side: {{reason}}.",
              recommendation: "Reconnect the wire to a visible, existing pin."
            },
            mainsWireConnectedToLowVoltageComponent: {
              title: "Mains connected to unsuitable component",
              shortDescription: "An L/N/PE net is connected to a non-mains terminal.",
              description: "{{handle}} on {{component}} is in a mains net, but is not an L/N/PE terminal.",
              recommendation: "Remove this connection and use only terminals intended for mains voltage."
            },
            groundAndSupplyPolaritySwapped: {
              title: "Positive supply and GND are connected",
              shortDescription: "A net contains both ground and DC supply.",
              description: "GND and supply terminals are connected in this net. This is likely reversed polarity or a short circuit.",
              recommendation: "Separate positive supply and GND connections and check polarity."
            },
            supplyVoltageUnknown: {
              title: "Supply voltage is unknown",
              shortDescription: "A supply net has a source whose voltage cannot be resolved.",
              description: "The supply from {{source}} feeds inputs, but the voltage value cannot be resolved.",
              recommendation: "Set the voltage value on the source or dependent field."
            },
            signalOutputWithoutConsumer: {
              title: "{{signal}} output without consumer",
              shortDescription: "A signal output is wired but reaches no matching input.",
              description: "{{source}} is connected, but no matching {{signal}} input was found.",
              recommendation: "Route the signal to a matching input or remove the unused connection."
            },
            dataDirectionWrong: {
              title: "Data direction is implausible",
              shortDescription: "An LED data net connects only outputs or only inputs.",
              description: "These data terminals do not form a plausible source-to-sink connection: {{handles}}.",
              recommendation: "Connect DATA_out to DATA_in in the correct direction."
            },
            clockedLedClockMissing: {
              title: "Clock line is missing or mismatched",
              shortDescription: "A clocked LED strip has data but no matching clock connection.",
              description: "{{component}} needs a matching clock line for DATA. Problem: {{reason}}",
              recommendation: "Connect Clock_in to a separate matching digital clock signal.",
              reasons: {
                unconnected: "Clock_in is not connected.",
                ledChainMismatch: "In LED-to-LED chaining, Clock_in does not come from the matching clock output of the same upstream strip.",
                sameAsData: "Clock and Data use the same signal path.",
                supply: "Clock_in is connected to supply voltage.",
                groundOrBias: "Clock_in is connected to GND or a bias net.",
                noDigitalSource: "Clock_in has no reachable digital output source.",
                ledDataOrBackupNet: "The clock path also feeds LED Data_in or Backup_in.",
                differentController: "Data and Clock come from different controllers.",
                noControllerOrigin: "Data comes from a controller, but Clock does not have a safe controller origin."
              }
            },
            digitalBackupPairMismatch: {
              title: "Backup data line does not match",
              shortDescription: "Backup_in does not come from the matching Backup_out of the upstream LED strip.",
              description: "{{component}} is fed by data from {{source}}, but backup does not come from the same strip.",
              recommendation: "Connect Backup_in to Backup_out of the same upstream strip."
            },
            digitalBackupInputTiedToData: {
              title: "Backup_in is tied to data",
              shortDescription: "Backup_in is tolerated on the data net, but GND is recommended.",
              description: "{{component}} is not a downstream strip. Backup_in is on the data net instead of GND.",
              recommendation: "Prefer connecting Backup_in to GND."
            },
            digitalBackupInputNotGrounded: {
              title: "Backup_in is not tied to GND",
              shortDescription: "Backup_in of a first LED strip is not connected to GND.",
              description: "{{component}} is not fed by a previous LED strip. Backup_in must be tied to GND.",
              recommendation: "Connect Backup_in to GND."
            },
            fuseBypassed: {
              title: "Fuse is bypassed",
              shortDescription: "A fuse input and output are directly connected externally.",
              description: "Both sides of the fuse in {{component}} are externally in the same net. The protection function is bypassed.",
              recommendation: "Remove the external bridge across the fuse."
            },
            usbPowerPairInvalid: {
              title: "USB power connection is invalid",
              shortDescription: "USB power must connect exactly one USB source to exactly one USB device.",
              description: "This USB power net is not point-to-point: {{reason}}.",
              recommendation: "Use one direct USB wire from one USB power output to one USB device, without splitters or extra terminals."
            },
            wireWithoutPhysicalParameters: {
              title: "Power wire has no physical data",
              shortDescription: "A power, GND, or USB wire has no length or cross section.",
              description: "This wire is in a supply, GND, or USB net, but length or cross section is missing.",
              recommendation: "Set length and cross section for this wire."
            },
            sourceWireCrossSectionTooSmall: {
              title: "Wire at source is too small",
              shortDescription: "A wire directly at an energy source is too small for the source current limit.",
              description: "This wire is directly connected to an energy source. The wire can carry {{ampacity}} A; {{required}} A is required.",
              recommendation: "Choose a larger cross section or an energy source with a lower current limit."
            },
            sourceGroundWireCrossSectionTooSmall: {
              title: "Ground wire at source is too small",
              shortDescription: "A ground wire directly at an energy source is too small for the source current limit.",
              description: "This ground wire is directly connected to an energy source. The wire can carry {{ampacity}} A; {{required}} A is required.",
              recommendation: "Choose a larger cross section or an energy source with a lower current limit. Alternatively, route or insulate the ground wire so that a short circuit with supply wires is excluded even under fault conditions."
            },
            unfusedSupplyWireCrossSectionTooSmall: {
              title: "Unfused supply wire is too small",
              shortDescription: "A wire in a directly source-connected supply net is too small.",
              description: "This wire is in a net directly connected to an energy source. The wire can carry {{ampacity}} A; {{required}} A is required.",
              recommendation: "Choose a larger cross section, a source with a lower current limit, or add a suitable fuse in between."
            },
            fusedSupplyWireCrossSectionTooSmall: {
              title: "Fused supply wire is too small",
              shortDescription: "The fuse rating does not match the wire cross section.",
              description: "This wire is in a net connected to the energy source through a fuse. The fuse rating is too high for the wire ampacity of {{ampacity}} A.",
              recommendation: "Increase the cross section or reduce the fuse rating if the connected load does not need that much current."
            },
            ledSupplyInputNotAdequatelyProtected: {
              title: "LED supply input is not adequately protected",
              shortDescription: "A digital LED supply input is not adequately limited against possible source current.",
              description: "{{input}} can carry up to {{limit}} A, but it is not adequately limited by the source or a fuse.",
              recommendation: "Add a suitable fuse between the source and LED input or use a source with a lower current limit."
            },
            componentGroundWireCrossSectionSmallerThanSupply: {
              title: "Ground wire smaller than supply",
              shortDescription: "A ground wire at a component is smaller than a connected supply wire.",
              description: "The ground wire is {{crosssection}} mm2; the reference supply wire is {{required}} mm2.",
              recommendation: "Ground wires should generally have at least the cross section of the associated supply wires. Check the build carefully."
            },
            ledGroundWireCrossSectionSmallerThanSupply: {
              title: "LED ground wire smaller than supply",
              shortDescription: "A ground wire at an LED connection area is smaller than the local or nearest supply wire.",
              description: "The ground wire is {{crosssection}} mm2; the reference supply wire is {{required}} mm2.",
              recommendation: "Ground wires should generally have at least the cross section of the supply wires. Check the build carefully."
            },
            connectorGroundWireCrossSectionSmallerThanBranch: {
              title: "Ground backbone smaller than branch",
              shortDescription: "A ground wire between connector components is smaller than a downstream ground branch.",
              description: "This ground wire is {{crosssection}} mm2; a downstream branch requires {{required}} mm2.",
              recommendation: "Because the diagram does not describe the real cable routing, this warning can be a false positive. Check this point manually."
            },
            pinWireCrossSectionTooLarge: {
              title: "Wire does not fit the terminal",
              shortDescription: "The wire cross section is too large for this pin.",
              description: "{{handle}} has one connected wire with {{total}} mm2. The maximum is {{limit}} mm2. The connected wire has too much cross section and cannot be safely screwed down or soldered.",
              recommendation: "Use a cable with a smaller cross-sectional area or a suitable distributor/splitter or adapter. In many cases, it is also possible to use a short cable with a smaller cross-sectional area as an intermediate section."
            },
            pinTotalCrossSectionTooLarge: {
              title: "Wires do not fit the terminal together",
              shortDescription: "The total connected wire cross section is too large for this pin.",
              description: "{{handle}} has connected wires with {{total}} mm2 in total. The maximum is {{limit}} mm2. The connected wires have too much total cross section and cannot be safely screwed down or soldered together.",
              recommendation: "Reduce the total cross section on this pin or use a suitable splitter."
            },
            pinWireCrossSectionDifficult: {
              title: "Wire may be difficult to connect",
              shortDescription: "The wire cross section is still allowed for this pin, but critical.",
              description: "{{handle}} has one connected wire with {{total}} mm2. From {{limit}} mm2 upward, connecting or soldering this wire to the pin may be difficult.",
              recommendation: "Check whether the connection is practical and whether this cross section is really necessary or can be reduced. If a large cross section is used to minimize voltage drop, it is often possible to solder a short, thinner transition piece directly at the pin. Still consider the ampacity and model the transition accurately."
            },
            pinTotalCrossSectionDifficult: {
              title: "Wires may be difficult to connect together",
              shortDescription: "The total connected wire cross section is still allowed for this pin, but critical.",
              description: "{{handle}} has connected wires with {{total}} mm2 in total. From {{limit}} mm2 upward, connecting or soldering these wires together to the pin may be difficult.",
              recommendation: "Check whether the connection is practical and whether these cross sections are really necessary or can be reduced. If large cross sections are used to minimize voltage drop, it is often possible to solder a short, thinner transition piece directly at the pin. Still consider the ampacity and model the transition accurately."
            },
            duplicateParallelWire: {
              title: "Duplicate parallel connection",
              shortDescription: "Multiple wires connect the same two pins.",
              description: "{{count}} wires connect the same pin pair.",
              recommendation: "Remove accidentally duplicated wires."
            }
          }
        },
        "component-rules": {
          title: "Component rules",
          description: "Checks fundamental requirements of individual components.",
          issues: {
            requiredPinUnconnected: {
              title: "Required pin is not connected",
              shortDescription: "A component has a pin that must be connected.",
              description: "{{component}} has required pins without a connection: {{handles}}.",
              recommendation: "Connect all pins of this component that are marked as required connections."
            },
            groundMissing: {
              title: "Component without ground",
              shortDescription: "A component with a GND pin is not connected to ground.",
              description: "{{component}} has GND pins, but none of them is connected to a ground net.",
              recommendation: "Connect at least one GND pin of this component to the common ground net."
            },
            powerMissing: {
              title: "Component without supply",
              shortDescription: "A component with a supply input is not powered.",
              description: "{{component}} has supply or USB inputs, but no supply input is connected to a supply net containing a suppl_out pin of another component, and no USB terminal is connected to a USB net.",
              recommendation: "Connect a supply input to a suitable external voltage source or connect the USB terminal to a USB supply."
            },
            mainsInputMissing: {
              title: "{{label}} input is not connected",
              shortDescription: "A component with a {{label}} input is not connected to the matching net.",
              description: "{{component}} has {{label}} inputs, but at least one of them is not connected to a matching {{label}} net.",
              recommendation: "Connect every {{label}} input of this component to the matching {{label}} net."
            },
            unusedRequiredFunctionalGroup: {
              title: "Used functional group is incomplete",
              shortDescription: "An LED input group is only partially connected.",
              description: "{{component}} has a used data input, but supply or GND for that group is missing.",
              recommendation: "Connect data, supply, and GND for the LED input group."
            },
            controlledOutputWithoutControlInput: {
              title: "Switched output has no control signal",
              shortDescription: "A used controllable output has no digital control input.",
              description: "{{component}} uses {{output}}, but the related control input {{control}} is not connected to a digital net.",
              recommendation: "Connect the control input to a suitable digital output, or disconnect the switched output if it is not used."
            },
            analogLedColorChannelUnconnected: {
              title: "Color channel is not connected",
              shortDescription: "A color of an analog LED strip cannot be controlled.",
              description: "{{component}} has no connected {{color}} channel. Affected pins: {{handles}}.",
              recommendation: "Connect at least one {{color}} terminal of the strip to a suitable PWM output if this color should be controllable."
            },
            analogLedColorChannelMultiplePwmSignals: {
              title: "Color channel uses multiple PWM signals",
              shortDescription: "One color of an analog LED strip is connected to different PWM outputs.",
              description: "{{component}} has its {{color}} channel connected to multiple PWM signals: {{signals}}. Affected pins: {{handles}}.",
              recommendation: "Connect all terminals of the same color channel to the same PWM signal. For higher power, split the analog strip into separate strips or isolated segments."
            },
            componentHasOnlyOneTerminalConnected: {
              title: "Only one terminal is connected",
              shortDescription: "A two-terminal component has only one connected pin.",
              description: "{{component}} is connected only at {{handle}}.",
              recommendation: "Connect both terminals or remove the unused component."
            },
            capacitorPolarityMismatch: {
              title: "Capacitor polarity is wrong",
              shortDescription: "A polarized capacitor is likely reversed.",
              description: "{{component}} has plus on GND or minus on supply.",
              recommendation: "Connect plus to positive supply and minus to GND."
            },
            mainsConnectorIncomplete: {
              title: "Mains connection is incomplete",
              shortDescription: "A mains component has only L or only N connected.",
              description: "{{component}} has an incomplete L/N connection.",
              recommendation: "Connect L and N correctly or disconnect mains completely."
            },
            protectiveEarthMissingForMetalOrMainsDevice: {
              title: "Protective earth is missing",
              shortDescription: "A mains component with PE is missing protective earth.",
              description: "{{component}} uses mains voltage, but PE is not connected correctly.",
              recommendation: "Connect PE to the protective earth net."
            },
            supplyInputOnlyInternallyPowered: {
              title: "Supply is only internally forwarded",
              shortDescription: "A component appears connected only through internal supply pins.",
              description: "{{component}} has supply inputs, but no external voltage source is reachable.",
              recommendation: "Connect the supply to an external source."
            },
            fuseCurrentMissingOrUnderspecified: {
              title: "Fuse rating is missing",
              shortDescription: "A fuse has no recognizable nominal current.",
              description: "{{component}} contains a fuse without an evaluable nominal current.",
              recommendation: "Set or check the fuse rating."
            },
            isolatedComponent: {
              title: "Component is isolated",
              shortDescription: "A technical component has no connected wires.",
              description: "{{component}} is not wired in the diagram.",
              recommendation: "Wire the component or remove it if it is not needed."
            },
            componentDefinitionIncompleteForChecks: {
              title: "Component definition is incomplete",
              shortDescription: "A pin has incomplete metadata for checks.",
              description: "{{handle}} on {{component}} has missing or incomplete check metadata.",
              recommendation: "Add functions, voltage limits, or output voltage data in the component definition."
            },
            ambiguousMultiFunctionHandle: {
              title: "Ambiguous pin functions",
              shortDescription: "A pin has multiple check-relevant functions.",
              description: "{{handle}} has these functions: {{functions}}.",
              recommendation: "Check whether this function combination is intentional and unambiguous for checks."
            },
            customComponentUsed: {
              title: "Custom component used",
              shortDescription: "The diagram uses at least one custom component.",
              description: "The diagram uses the custom component {{component}}. This may affect check results if the component is not correctly or sufficiently defined.",
              recommendation: "Use built-in components whenever possible."
            },
            sn74Ahct125nUsedChannelInputMissing: {
              title: "SN74AHCT125N channel input is not driven",
              shortDescription: "A used buffer output has an input without a digital output source or an /OE pin that is neither digitally driven nor tied to GND.",
              description: "{{component}} channel {{channel}} drives a digital input via {{output}}, but these related pins are not connected correctly: {{handles}}. A must be on a net with dig_out; /OE may be on a net with dig_out or GND.",
              recommendation: "Connect the related A pin to a suitable digital output and the /OE pin to a digital output or GND, or disconnect the unused Y output from the digital input."
            },
            sn74Ahct125nDirectLedOutputMissingSeriesResistor: {
              title: "SN74AHCT125N output directly connected to LED input",
              shortDescription: "An SN74AHCT125N output is directly connected to an LED data or clock input.",
              description: "{{output}} is directly connected to {{input}} on {{led}}. This signal path should typically include a series resistor of about 68 ohms.",
              recommendation: "Place a resistor of about 68 ohms between the SN74AHCT125N output and the LED data/clock input."
            },
            digitalLedSignalGroupGroundMissing: {
              title: "Digital LED input group has no GND",
              shortDescription: "A data or clock input is connected, but the GND of the same LED input group is not connected.",
              description: "{{component}} has connected digital signal inputs in group {{group}} ({{signals}}), but no GND connection in the same group.",
              recommendation: "Connect the GND pin of the same LED strip group (_start, _end, or _middle_N) to the common ground net."
            }
          }
        }
      }
    },
    simulation: {
      title: "Simulate current flow",
      betaNoticeTitle: "Beta version",
      betaNoticeDescription: "The simulation is still under development. Results can help you judge the wiring, but they do not replace measuring the real build.",
      infoButton: "What is simulated?",
      infoModalTitle: "What the simulation calculates",
      infoModalIntro: "The simulation estimates how voltage and current are distributed in your current diagram.",
      infoModalItems: {
        power: "It uses power supplies, DC/DC converters and loads from the diagram.",
        wires: "It takes wire length and cross-section into account so voltage drops become visible.",
        leds: "For LED strips, brightness, color mode and voltage along the strip are evaluated.",
        protection: "It reports suspicious points such as high current, low voltage or overloaded fuses.",
        limits: "It simulates a DC snapshot, not data protocols, signal waveforms, inrush current or heat buildup."
      },
      infoModalCaution: {
        label: "Important!",
        text: "Typical components are simulated here. Especially for power supplies and LED strips, there are many variants whose behavior can differ significantly. A real build will therefore always have values that are more or less different from the simulated ones. Even so, this simulation gives you a good reference point for your design."
      },
      infoModalModelDetails: {
        title: "How the models are simplified",
        leds: {
          title: "LED strips:",
          description: "Digital LED strips are split into small sections. For each section, the simulation estimates current from brightness, color mode and local voltage. The copper traces in the strip are modeled as resistors, which makes the voltage drop along the strip visible."
        },
        powerSources: {
          title: "Voltage sources:",
          description: "Power supplies are treated as regulated DC voltage sources with current limits. Up to the current limit they approximately hold their output voltage. During overload, a voltage drop is modeled instead of reproducing the exact protection behavior of every real power supply."
        },
        dcdc: {
          title: "DC/DC converters:",
          description: "DC/DC converters are treated as components that create a regulated output voltage from an input voltage. Output current limits and limited input power are taken into account. Efficiency, temperature effects and fast control behavior are simplified."
        },
        wires: {
          title: "Wires:",
          description: "Wires are calculated as ohmic resistors. The longer the wire and the smaller the cross-section, the higher the resistance. Current through that resistance creates a voltage drop, which is shown in the diagram."
        }
      },
      infoModalNote: "Use the simulation as a plausibility check for your design. Safety-critical builds and finished installations should still be measured and checked properly.",
      inDevelopmentTitle: "Simulations are still in development",
      comingSoon: "Simulation of power distribution will be implemented in future. Stay tuned!",
      settings: "Settings",
      brightness: "Brightness: {{value}}%",
      buttonRun: "Simulate",
      buttonDelete: "Delete results",
      displayMode: {
        label: "Result display",
        default: "Default",
        extended: "Extended",
        defaultDescription: "Shows relevant currents, supply outputs, USB supply voltage and LED voltages.",
        extendedDescription: "Shows all available simulation labels."
      },
      notRun: "No simulation has been run yet.",
      running: "Simulation is running...",
      invalidated: "Simulation results were removed because the diagram changed.",
      blockedTitle: "Simulation not started",
      blockedDescription: "Run a current diagram check without errors before starting the simulation.",
      diagramCheckDebugBypass: "Debug mode: simulation starts without diagram-check gating.",
      diagramCheckSettingsBypass: "Advanced setting enabled: simulation starts even if diagram-check errors exist.",
      diagramCheckGate: {
        "not-checked": {
          title: "Diagram check required",
          description: "Run the diagram check before starting the simulation."
        },
        stale: {
          title: "Diagram check is outdated",
          description: "The diagram changed after the last check. Run the diagram check again."
        },
        "has-errors": {
          title: "Diagram check has {{count}} error(s)",
          description: "Fix the diagram-check errors before starting the simulation. Warnings do not block simulation."
        }
      },
      modelReadyTitle: "Simulation model created",
      modelReadyDescription: "{{components}} simulated component(s), {{wires}} simulated wire(s).",
      failedTitle: "Simulation failed",
      failedDescription: "The simulation model could not be created. Check the messages below.",
      workerFailedTitle: "Simulation worker failed",
      noIssues: "No simulation messages.",
      issueCount: "{{count}} simulation message(s)",
      affectedElements: "Affected elements",
      targetPin: "{{component}} - {{pin}}",
      targetWire: "Wire: {{source}} -> {{target}}",
      targetComponent: "{{component}}",
      ledVoltagePlot: {
        title: "LED strip voltage plot",
        openButton: "Show LED voltage plot",
        closeButton: "Close",
        modalTitle: "LED voltage over length: {{component}}",
        xAxis: "Length along strip (m)",
        yAxis: "VLED (V)",
        ledCounts: "Logical LEDs: {{logical}}; physical LEDs: {{physical}}",
        minVoltage: "Minimum {{voltage}} V at {{distance}} m",
        pointTooltip: "{{distance}} m: {{voltage}} V, section {{section}}, LED {{index}}"
      },
      issues: {
        dcdcInputPowerAmbiguous: {
          title: "DCDC input power limit is ambiguous",
          description: "Multiple input voltage sources are passively reachable from this DCDC input. The dynamic input-power limit was not calculated because source sharing is not modeled."
        },
        dcdcInputPowerLimited: {
          title: "DCDC input power limited",
          description: "DCDC output current {{current}} A exceeds the dynamic input-power limit {{limit}} A. The output voltage was reduced by the DCDC input power model."
        },
        currentLimit: {
          title: "Current limit exceeded",
          description: "Voltage source current {{current}} A exceeds limit {{limit}} A. The output voltage was reduced by the source overload model."
        },
        currentLimitReduced: {
          description: "Voltage source load exceeded limit {{limit}} A before output voltage reduction. Final current is {{current}} A after output voltage reduction."
        },
        currentLimitExtreme: {
          title: "Current limit exceeded too far",
          description: "Voltage source current {{current}} A is above 150% of the limit {{limit}} A. Simulation was stopped."
        },
        fuseCurrent: {
          title: "Fuse current exceeded",
          description: "Fuse current {{current}} A exceeds nominal current {{limit}} A."
        },
        analogLedPwmInfo: {
          title: "Analog LEDs simulated at full brightness",
          description: "Analog LED strips are always simulated at 100% brightness (ON-state). Displayed voltages and currents are peak values. At brightness {{brightness}}%, PWM duty cycle is {{dutyCycle}}%. For average values: I_avg = I_on \xD7 {{factor}}."
        },
        pinVoltageLow: {
          title: "Supply voltage is too low",
          description: "Supply voltage is {{voltage}} V, below the minimum {{limit}} V."
        },
        pinVoltageHigh: {
          title: "Supply voltage is too high",
          description: "Supply voltage is {{voltage}} V, above the maximum {{limit}} V."
        },
        pinCurrentLimit: {
          title: "Pin current limit exceeded",
          description: "Pin current {{current}} A exceeds the maximum {{limit}} A."
        },
        wireAmpacityExceeded: {
          title: "Wire current exceeds ampacity",
          description: "The simulated current {{current}} A exceeds the wire ampacity {{limit}} A for {{crosssection}} {{conductor}}. For common wire types this cross-section is too small. Use a wire type rated for higher temperature/current or increase the cross-section."
        },
        wireAmpacityFullLoadRequired: {
          title: "Full-load simulation required for wire ampacity",
          description: "Wire ampacity can only be evaluated reliably after a full-load simulation.",
          descriptionRgb: "For RGB strips, wire ampacity can only be evaluated reliably after a simulation at 100% brightness with RGB white. Separate + RGB white is equivalent for RGB-only strips and is also accepted.",
          descriptionRgbw: "Wire ampacity can only be evaluated reliably after a full-load simulation at 100% brightness with Separate + RGB white, because the diagram contains RGBW strips."
        },
        ledStripSupplyVoltageLow: {
          title: "LED strip supply voltage is too low",
          description: "VLED at a connected LED strip supply point is {{voltage}} V, below the minimum {{limit}} V. Increase the power supply voltage, or increase the available power if the power supply is current-limiting."
        },
        ledStripVoltageDropHigh: {
          title: "LED strip voltage drop is too high",
          description: "The connected supply points are within range, but the lowest VLED along the strip is {{voltage}} V, below the critical curve value {{limit}} V. Color rendering may be noticeably distorted. Add more power injection points along the LED strip."
        },
        ledStripVoltageDropWarning: {
          title: "LED strip voltage drop is too high",
          description: "The connected supply points are within range, but the lowest VLED along the strip is {{voltage}} V, below the warning value {{limit}} V. Color rendering may be slightly distorted. Add more power injection points along the LED strip."
        },
        ledStripVoltageLow: {
          title: "LED strip voltage is too low",
          description: "Lowest LED strip voltage is {{voltage}} V, below the minimum {{limit}} V."
        },
        ledStripVoltageHigh: {
          title: "LED strip voltage is too high",
          description: "Highest LED strip voltage is {{voltage}} V, above the maximum {{limit}} V."
        },
        unpoweredSubnet: {
          title: "Unpowered subcircuit ignored",
          description: "A valid simulation subcircuit is not reachable from a voltage source and was ignored."
        },
        missingSimdata: {
          title: "Component has no simulation model",
          description: "This component is connected to a simulated supply, GND, or PWM net, but it does not define simulation data."
        },
        solverFailed: {
          title: "Simulation solver failed",
          description: "Solver returned status {{status}}."
        },
        solverNotConverged: {
          title: "Simulation solver did not converge",
          description: "Voltage-dependent LED currents did not converge within the iteration limit."
        },
        customComponentUsed: {
          title: "Custom component used",
          description: "The diagram uses at least one custom component. This may affect simulation results if the component is not correctly or sufficiently defined.",
          recommendation: "Use built-in components whenever possible."
        }
      },
      severity: {
        error: "Error",
        warning: "Warning",
        info: "Info"
      },
      colorModes: {
        rgbWhite: "RGB white",
        separateWhite: "Separate white",
        separateAndRgbWhite: "Separate + RGB white",
        red: "Red",
        green: "Green",
        blue: "Blue"
      }
    },
    tools: {
      title: "Tools",
      wireInstallationButton: "Wire installation",
      wireInstallationDescription: "Settings for the wire cross-section check.",
      wireInstallationTitle: "Wire installation",
      wireInstallationTypeLabel: "Installation",
      ambientTemperatureLabel: "Ambient temperature",
      wireInstallationTypes: {
        surface: "On surface",
        conduit: "In conduit",
        insulatedWall: "In insulated wall"
      },
      rerouteAllButton: "Re-route all wires",
      rerouteAllTooltip: "Sequentially re-route all wires with Pathfinder",
      rerouteAllDisabledPF: "Only available in Auto/PF connection mode",
      rerouteAllDisabledEmpty: "There are no wires in the diagram",
      rerouteAllDescription: "Routes short component pairs first and keeps wire IDs, connections, and properties.",
      rerouteAllSuccess: "All wires were re-routed.",
      selectedComponent: "Selected Component",
      editLocalComponent: "Edit Component",
      copyAsLocalComponent: "Copy as Local Component",
      copiedAsLocal: "Copied as local component.",
      copyAsLocalFailed: "Copy failed."
    },
    advancedSettings: {
      title: "Advanced settings",
      simulationSettingsButton: "Simulation settings",
      simulationSettingsDescription: "Options for starting the electrical simulation.",
      simulationSettingsTitle: "Simulation settings",
      allowSimulationWithDiagramCheckErrorsLabel: "Start simulation even when diagram checks report errors",
      allowSimulationWithDiagramCheckErrorsDescription: "Use this only when you deliberately want to inspect a diagram that still has check errors. Warnings never block simulation.",
      autosaveEnabledLabel: "Automatically save diagram locally",
      autosaveEnabledDescription: "Keeps one recovery copy in this browser. Turning this off deletes the current autosave."
    },
    export: {
      title: "Save / export / examples",
      buttonSave: "Save model",
      buttonSaveAs: "Save model as...",
      buttonExportPNG: "Export model to PNG file",
      buttonExportJPEG: "Export model to JPEG file",
      buttonExportSVG: "Export model to SVG file",
      buttonOpen: "Open model...",
      buttonShare: "Generate public link to the model",
      currentFile: "Current file: {{name}}",
      saveAsModalTitle: "Save model as",
      saveAsModalOk: "Save",
      dividerExport: "Export",
      dividerSaveOpen: "Save / Open",
      dividerShare: "Share",
      dividerExamples: "Load examples",
      share: {
        modalTitle: "Share model - generate link",
        modalLinkText: "Link:",
        modalLinkBeingGenerated: "... generating ... please wait ...",
        modalButtonOK: "OK",
        modalButtonClose: "Close",
        modalButtonCancel: "Cancel",
        modalAttentionText: 'When you click "OK" your model, along with all the entered data, will be transferred to a public server (https://github.com) and saved there. For this purpose, your model data and your IP address will also be transferred to https://wled-api.myhome-control.de/. You will then be shown a link that you can use to share the model with others.',
        modalLinkError: "An error occurred! Please try again if necessary.",
        tooltipCopyLink: "Copy link to clipboard",
        messageLinkCopied: "Link copied to clipboard!"
      },
      selectExample: "Select example ..."
    }
  },
  footRow: {
    legalNotice: {
      title: "Legal notice",
      responsible: "Responsible: Wladislaw Waag",
      address: "Address: Wasserburger Landstr. 29, 81825 Munich, Germany",
      contact: "Contact: +49 (0) 176 47 11 5206, info@myhome-control.de",
      disputeText: "",
      disputeSettlmentText: "Consumer dispute settlement / universal arbitration board: We are neither willing nor obliged to participate in dispute settlement proceedings before a consumer arbitration board."
    },
    dataPrivacy: {
      title: "Data privacy",
      text1: "This page is hosted and operated as part of 'Github Pages'. It is possible and probable that Github collects and processes personal data, which then also affects visitors of the wled-compile.github.io web page. We have, however, no influence on it. Please read the Github privacy statement:",
      text2: "In addition, as soon as you use 'Share' functionality, your IP address, the model you created and all the data you entered forwarded to https://myhome-control.de and to https://github.com/wled-development/wled-wiring-store. This is absolutely necessary for this functionality. The data protection declaration for https://myhome-control.de can be found at",
      text4: "When the Wiring Designer is opened, https://wled-api.myhome-control.de/counter-api/counter.php is called once to count application usage. No cookies or local identifiers are set. Errors, unavailability, and response values from this service are ignored.",
      text3: "Our website contains links to external websites over which we have no control. We cannot accept any liability for this third-party content. The respective provider or operator of the pages is always responsible for the content of the linked pages. The linked pages were checked for possible legal violations at the time of linking. Illegal content was not recognizable at that time. If we become aware of any legal violations, we will remove the relevant link immediately."
    },
    links: {
      title: "Useful links",
      link1Text: "Official WLED documentation:",
      link2Text: "WLED FAQ:",
      link3Text: "WLED Calculator:",
      link4Text: "Extended WLED Online Installer:",
      link5Text: "Compile your own WELD SW online:",
      link6Text: "Buy WLED Controller (Germany):",
      link7Text: "Buy WLED Controller (worldwide):"
    },
    contribute: {
      title: "Contribute/GitHub",
      text: "Contributions are highly appreciated! If you'd like to contribute, please follow the project's GitHub link:"
    }
  },
  examples: {
    example1: "ESP32 uC + Level Shifter + DC/DC + 24V LED strip",
    example2: "ABC! WLED Controller + 24V LED Strip",
    example3: "ABC! WLED Controller + long 24V LED Strip + LineIn + Ethernet",
    example4: "ABC! WLED Controller + Long Range Extension",
    example5: "ABC! WLED Controller + Anal. 24V LED Strip + PWM Board"
  },
  compData: {
    Router: {
      name: "WAN/LAN Router",
      description: "A generic WLAN/LAN router.",
      descriptionShort: "generic"
    },
    Button: {
      name: "Push Button",
      description: "A generic push button. When pressed and held, the contact is closed. The contact opens as soon as the button is released. Not to be confused with a switch.",
      descriptionShort: "generic"
    },
    DC_JACK_FEMALE: {
      name: "DC Connector",
      description: "Used to split a power supply with a DC connector into a + and - wire.",
      descriptionShort: "for up to 3A"
    },
    Elko: {
      name: "Electrolytic Capacitor",
      description: "An electrolytic capacitor with selectable capacitance. Pay attention to polarity! Often used to stabilize the power supply for LEDs or other components.",
      descriptionShort: "selectable capacitance"
    },
    ESP32_30P: {
      name: "ESP32 uC 30 Pins",
      description: "ESP32 controller, version with 30 pins. Also known as NodeMCU.",
      descriptionShort: "controller"
    },
    ESP32_38P: {
      name: "ESP32 uC 38 Pins",
      description: "ESP32 controller, version with 38 pins. Also known as NodeMCU.",
      descriptionShort: "controller"
    },
    ESP32C3D1mini: {
      name: "ESP32-C3 D1 mini",
      description: "ESP32-C3 controller in D1 mini format. WLED can run on this controller type with limitations.",
      descriptionShort: "controller"
    },
    ESP32C3_supermini: {
      name: "ESP32-C3 supermini",
      description: "ESP32-C3 controller, supermini. WLED can run on this controller type with limitations.",
      descriptionShort: "Controller"
    },
    ESP32D1mini: {
      name: "ESP32 D1 mini",
      description: "ESP32 controller in D1 mini format.",
      descriptionShort: "controller"
    },
    ESP32S3D1mini: {
      name: "ESP32-S3 D1 mini",
      description: "ESP32-S3 controller in D1 mini format. WLED can run on this controller type with limitations.",
      descriptionShort: "controller"
    },
    ESP8266D1mini: {
      name: "ESP8266 D1 mini",
      description: "ESP8266 controller in D1 mini format. No longer recommended for new WLED projects (too weak).",
      descriptionShort: "controller"
    },
    InfoNode: {
      name: "Text",
      description: "A text element to add labels or notes to the diagram.",
      descriptionShort: "for notes etc."
    },
    INMP441: {
      name: "INMP441 microphone",
      description: "INMP441 microphone. It is a digital microphone supported by WLED for sound-reactive effects and delivers high quality.",
      descriptionShort: "digital"
    },
    IR_KY022: {
      name: "KY022 IR receiver",
      description: "KY-022 infrared receiver, supported by WLED, allows controlling WLED with an IR remote.",
      descriptionShort: "infrared"
    },
    IR_TSOP38238: {
      name: "TSOP38238 IR Receiver",
      description: "TSOP38238 infrared receiver, supported by WLED, allows controlling WLED with an IR remote.",
      descriptionShort: "infrared"
    },
    Kerko: {
      name: "Ceramic Capacitor",
      description: "Ceramic capacitor with selectable capacitance. Commonly used at the input of switching electronic circuits (between power and ground) to suppress noise. Should be connected using the shortest possible leads/traces.",
      descriptionShort: "selectable capacitance"
    },
    LineBoxNode: {
      name: "Rectangle",
      description: "An element to draw a rectangle (filled or empty).",
      descriptionShort: "drawing element"
    },
    miniOTOFuse: {
      name: "Melting Fuse",
      description: "A fuse from the automotive sector. Ideal for voltages up to 32V. Only buy from specialized dealers, as many cheap copies on marketplaces do not function properly. WLED calculator (www.wled-calculator.github.io) can be used for dimensioning.",
      descriptionShort: "selectable 4-30A"
    },
    FUSE_Board: {
      name: "Fuse board",
      description: "For power distribution and fusing.",
      descriptionShort: "4 channels"
    },
    PIR_HCSR501: {
      name: "HC-SR501 PIR Sensor",
      description: "PIR motion sensor of type HCSR501. Can be used with WLED.",
      descriptionShort: "motion detector"
    },
    PLUG_LNPE: {
      name: "Power Plug",
      description: "Plug for 230V power outlets. Warning: Risk of death! Only use if you have appropriate knowledge.",
      descriptionShort: "for 230V AC"
    },
    PSU_HP: {
      name: "Power supply",
      description: "Power supply with selectable voltage/current (power). These are typically high-performance supplies used for larger setups. Power plug must be connected separately.",
      descriptionShort: "selectable V/I"
    },
    PSU_USB: {
      name: "USB Power Supply",
      description: "USB power supply with 5V output voltage and selectable current up to 5A.",
      descriptionShort: "5V, selectable I"
    },
    PSU_USB_WIRES: {
      name: "USB Power Supply",
      description: "USB power supply with 5V output voltage, selectable current up to 5A, and separate +/- wires.",
      descriptionShort: "5V, separate +/- wires"
    },
    Resistor: {
      name: "Resistor",
      description: "Electrical resistor of selectable value.",
      descriptionShort: "selectable value"
    },
    SN74AHCT125N: {
      name: "Level Shifter",
      description: "A level shifter type recommended for WLED. A level shifter is necessary to convert the microcontroller's control signal (3.3V) to the LED data input (5V) level for addressable LEDs. Without a level shifter, flickering often occurs (almost always with 12V and 24V LEDs).",
      descriptionShort: "SN74AHCT125N"
    },
    SolderJoint: {
      name: "Solder Joint",
      description: "Representation of a solder joint, e.g., to connect wires together.",
      descriptionShort: "for wires etc."
    },
    WAGO_2X: {
      name: "WAGO Connector 2x",
      description: "Widely used spring clamp connector, two-way.",
      descriptionShort: "spring clamp"
    },
    WAGO_3X: {
      name: "WAGO Connector 3x",
      description: "Widely used spring clamp connector, three-way.",
      descriptionShort: "spring clamp"
    },
    WAGO_5X: {
      name: "WAGO Connector 5x",
      description: "Widely used spring clamp connector, five-way.",
      descriptionShort: "spring clamp"
    },
    WireInfoNode: {
      name: "Wire Info",
      description: "Information about the wire.",
      descriptionShort: " "
    },
    WS2812B_5V_30LPM: {
      name: "WS2812B RGB",
      description: "WS2812 RGB LED strip, 5V, 30 LEDs per meter, individually addressable LEDs.",
      descriptionShort: "5V, 30 LEDs/m"
    },
    WS2812B_5V_74LPM: {
      name: "WS2812B RGB",
      description: "WS2812 RGB LED strip, 5V, 74 LEDs per meter, individually addressable LEDs.",
      descriptionShort: "5V, 74 LEDs/m"
    },
    WS2812B_5V_96LPM: {
      name: "WS2812B RGB",
      description: "WS2812 RGB LED strip, 5V, 96 LEDs per meter, individually addressable LEDs.",
      descriptionShort: "5V, 96 LEDs/m"
    },
    WS2812B_5V_144LPM: {
      name: "WS2812B RGB",
      description: "WS2812 RGB LED strip, 5V, 144 LEDs per meter, individually addressable LEDs.",
      descriptionShort: "5V, 144 LEDs/m"
    },
    SK6812_5V_30LPM: {
      name: "SK6812 RGBW",
      description: "SK6812 RGBW LED strip, 5V, 30 LEDs per meter, individually addressable LEDs with separate white channel.",
      descriptionShort: "5V RGBW, 30 LEDs/m"
    },
    SK6812_5V_144LPM: {
      name: "SK6812 RGBW",
      description: "SK6812 RGBW LED strip, 5V, 144 LEDs per meter, individually addressable LEDs with separate white channel.",
      descriptionShort: "5V RGBW, 144 LEDs/m"
    },
    MHC_V43: {
      name: "WLED V43 Controller",
      description: "A professional WLED controller for 5V, 12V or 24V addressable LEDs. Includes ESP32 microcontroller, SN74AHCT level shifter, fuse, capacitor, EMI filter. Optional accessories include Ethernet adapter, INMP441 microphone, line-in adapter, and USB adapter.",
      descriptionShort: "ESP32 based"
    },
    MHC_V57: {
      name: "WLED PRO V57 Controller",
      description: "A professional WLED controller for 5V, 12V or 24V addressable LEDs. Includes ESP32 microcontroller (8MB Flash, 2MB PSRAM), SN74AHCT level shifter, fuse, capacitor, EMI filter, iMOSFET. Optional accessories include Ethernet adapter, INMP441 microphone, line-in adapter, and USB adapter.",
      descriptionShort: "ESP32 based"
    },
    MHC_SwitchBoard: {
      name: "WLED switch board",
      description: "A better/modern alternative to relais board for switching LEDs completely off. Overcurrent, overtemperature, short circuit, and reverse polarity protection.",
      descriptionShort: "universal for 5-24V"
    },
    MHC_PWMBoard: {
      name: "WLED PWM board",
      description: "The board uses MOSFETs to control analog LED strips with PWM signals. 3 channels, each max. 5A. Overcurrent, overtemperature, short circuit, and reverse polarity protection.",
      descriptionShort: "universal for 12-48V"
    },
    MHC_RS485_R: {
      name: "RS-485 receiver",
      description: "RS-485 receiver for use as a range extender receiver with the RS-485 adapter.",
      descriptionShort: "RS-485 receiver"
    },
    MHC_RS485_T: {
      name: "RS-485 transmitter",
      description: "RS-485 transmitter for use e.g. as a range extender in combination with the RS-485 receiver.",
      descriptionShort: "RS-485 transmitter"
    },
    MHC_Relay5V: {
      name: "5V Relay Board",
      description: "A professional relay board for use with 5V addressable LEDs. Allows turning off the LED strips when not in use via relays, saving energy, extending LED strip life, and increasing safety. Two paths allow two separate controls or, e.g., control of two power inputs.",
      descriptionShort: "for 5V LEDs"
    },
    MHC_Relay12V: {
      name: "12V Relay Board",
      description: "A professional relay board for use with 12V addressable LEDs. Allows turning off the LED strips when not in use via relays, saving energy, extending LED strip life, and increasing safety. Two paths allow two separate controls or, e.g., control of two power inputs.",
      descriptionShort: "for 12V LEDs"
    },
    MHC_Relay24V: {
      name: "24V Relay Board",
      description: "A professional relay board for use with 24V addressable LEDs. Allows turning off the LED strips when not in use via relays, saving energy, extending LED strip life, and increasing safety. Two paths allow two separate controls or, e.g., control of two power inputs.",
      descriptionShort: "for 24V LEDs"
    },
    AUDIO_SOURCE: {
      name: "Audio Source",
      description: "A generic audio signal source.",
      descriptionShort: "Line-out"
    },
    LM2596_PCB: {
      name: "LM2596 DC/DC",
      description: "DC/DC (step-down) converter with adjustable output voltage.",
      descriptionShort: "adjustable output"
    },
    IRLZ44N: {
      name: "IRLZ44N",
      description: "MOSFET. This type is recommended for use with WLED and can be used to control analog LED strips.",
      descriptionShort: "N-Ch MOSFET"
    },
    DCDC_mini: {
      name: "DC/DC Mini",
      description: "DC/DC (step-down) converter with adjustable output voltage.",
      descriptionShort: "adjustable output"
    },
    WS2814_24V_60LPM: {
      name: "WS2814 RGBW",
      description: "RGBW LED strip, individually addressable LEDs in groups of 6 (1 logical LED = 6 physical).",
      descriptionShort: "24V, 60 LEDs/m"
    },
    WS2813_5V_60LPM: {
      name: "WS2813 RGB",
      description: "RGB LED strip with backup-line.",
      descriptionShort: "5V, 60 LEDs/m"
    },
    WS2815_12V_30LPM: {
      name: "WS2815 RGB",
      description: "RGB LED strip with backup-line.",
      descriptionShort: "12V, 30 LEDs/m"
    },
    WS2815_12V_96LPM: {
      name: "WS2815 RGB",
      description: "RGB LED strip with backup-line.",
      descriptionShort: "12V, 96 LEDs/m"
    },
    WS2815_12V_144LPM: {
      name: "WS2815 RGB",
      description: "RGB LED strip with backup-line.",
      descriptionShort: "12V, 144 LEDs/m"
    },
    WS2814_12V_30LPM: {
      name: "WS2814 RGBW",
      description: "RGBW LED strip, individually addressable LEDs in groups of 3 (1 logical LED = 3 physical).",
      descriptionShort: "12V, 30 LEDs/m"
    },
    WS2818_12V_30LPM: {
      name: "WS2818 RGB",
      description: "RGB LED strip, individually addressable LEDs in groups of 3 (1 logical LED = 3 physical).",
      descriptionShort: "12V, 30 LEDs/m"
    },
    FCOB_12V_720LPM: {
      name: "FCOB RGB",
      description: "FCOB RGB LED strip, 720 LEDs/m (240 LEDs each color per meter, 20 logical LEDs/m)",
      descriptionShort: "12V, 720 LEDs/m"
    },
    FCOB_24V_720LPM: {
      name: "FCOB RGB",
      description: "FCOB RGB LED strip, 720 LEDs/m (240 LEDs each color per meter, 20 logical LEDs/m)",
      descriptionShort: "24V, 720 LEDs/m"
    },
    FCOB_24V_784LPM: {
      name: "FCOB RGBW",
      description: "FCOB RGBW LED strip, 784 LEDs/m (196 LEDs each color per meter, 14 logical LEDs/m)",
      descriptionShort: "24V, 784 LEDs/m"
    },
    APA102_5V_30LPM: {
      name: "APA102 RGB",
      description: "APA102 LED strip with clock signal, 5V, 30 LEDs/Meter, individually addressable LEDs.",
      descriptionShort: "5V, 30 LEDs/m"
    },
    AN_WHITE_24V_240LPM: {
      name: "Analogue white",
      description: "Analogues LED strip (white 2835 LEDs), 24V, 240 LEDs/m, 2.5 cm segments (6 LEDs)",
      descriptionShort: "24V, 240 white LEDs/m"
    },
    AN_RGB_CCT_48V_90LPM: {
      name: "Anal. RGB CCT",
      description: "Analogues RGB CCT LED strip (5050 LEDs), 48V, 90 LEDs/m, segemnts of 16.65 cm (15 LEDs)",
      descriptionShort: "48V, 90 LEDs/m"
    },
    AN_RGB_24V_120LPM: {
      name: "Anal. RGB ",
      description: "Analogues RGB LED strip (2835 LEDs), 24V, 120 LEDs/m, segments of 5 cm (6 LEDs)",
      descriptionShort: "24V, 120 LEDs/m"
    },
    WS2805_24V_60LPM: {
      name: "WS2805 RGBW CCT",
      description: "RGBW CCT LED strip (digital), individually addressable LEDs in groups of 6 (1 logical LED = 6 physical).",
      descriptionShort: "24V, 60 LEDs/m"
    },
    WS2805_12V_60LPM: {
      name: "WS2805 RGBW CCT",
      description: "RGBW CCT LED strip (digital), individually addressable LEDs in groups of 6 (1 logical LED = 6 physical).",
      descriptionShort: "12V, 60 LEDs/m"
    }
  }
};

// src/translations/de.json
var de_default = {
  title: "Willkommen bei WLED Wiring Designer!",
  dragComponents: "Beginne mit dem Ziehen von Komponenten auf die Arbeitsfl\xE4che oder lade ein Beispiel",
  autosave: {
    restoreTitle: "Automatisch gespeichertes Diagramm gefunden",
    restoreDescription: "Ein lokal automatisch gespeichertes Diagramm ist vorhanden. Moechtest du es fortsetzen oder ein neues Diagramm starten?",
    savedAt: "Automatisch gespeichert: {{value}}",
    lastManualSaveAt: "Zuletzt manuell gespeichert: {{value}}",
    documentFileName: "Dateiname: {{name}}",
    continueButton: "Autosave fortsetzen",
    newDiagramButton: "Neues Diagramm starten",
    saveFailedTitle: "Autosave fehlgeschlagen",
    saveFailedDescription: "Das Diagramm konnte in diesem Browser nicht lokal gespeichert werden."
  },
  componentGroupTypes: {
    controller: "Controller",
    led: "LEDs",
    psu: "Netzteile",
    levelshifter: "Level Shifter",
    electronics: "Elektronik/Bauteile",
    others: "Sonstiges"
  },
  buttons: {
    rotate: "Drehen",
    longer: "Vergr\xF6\xDFern",
    shorter: "Verkleinern"
  },
  tooltip: {
    deleteWire: "Diese Verbindung l\xF6schen",
    selectColor: "Farbe ausw\xE4hlen",
    selectWireLength: "Kabell\xE4nge ausw\xE4hlen (physikalisch)",
    selectWireCrossSection: "Kabelquerschnitt ausw\xE4hlen (physikalisch)",
    selectWireWidth: "Kabelbreite ausw\xE4hlen (f\xFCr Zeichnung)",
    selectWireNetwork: "Ganzes Netz ausw\xE4hlen",
    clearWireNetwork: "Netzauswahl aufheben",
    putWireInfoNode: "Kabel Infobox hinzuf\xFCgen",
    rerouteWire: "Wire mit Pathfinder neu routen",
    startConnection: "Verbindung starten",
    closeConnection: "Verbindung abschliessen",
    rotateLeft: "Nach Links drehen",
    rotateRight: "Nach Rechts drehen",
    delete: "L\xF6schen",
    copy: "Kopie erstellen",
    enlarge: "Verl\xE4ngern",
    shorten: "Verk\xFCrzen",
    resizeLength: "L\xE4nge \xE4ndern",
    switchFilled: "Bef\xFCllt / nur mit Rand",
    increaseTextSize: "Text vergr\xF6\xDFern",
    decreaseTextSize: "Text verkleinern",
    textSize: "Textgr\xF6\xDFe",
    selectFont: "Schriftart ausw\xE4hlen",
    toggleBold: "Fett umschalten",
    textAlign: "Textausrichtung",
    selectMulti: "Mehrfachauswahl",
    deleteSelected: "Auswahl l\xF6schen",
    componentInfo: "Komponenten-Info anzeigen",
    simulatable: "Simulierbar",
    switchConnLineType: "Verbindungstyp umschalten",
    ledSimulationOptions: "LED-Simulation einstellen",
    editComponent: "Komponenten-Editor \xF6ffnen"
  },
  ledSimulationOptions: {
    title: "LED-Simulation",
    recommended: "empfohlen",
    whyButton: "Warum?",
    whyTitle: "Warum gibt es diese Optionen?",
    whyExplanation: "Es gibt sehr viele LED-Streifen auf dem Markt. Teilweise haben sie gleiche Bezeichnungen und kommen sogar vom gleichen Hersteller, unterscheiden sich aber deutlich in ihren Eigenschaften. Fuer die Modellierung haben wir viele Streifen vermessen und auf dieser Datenbasis unterschiedliche Optionen eingefuehrt. Wenn du nicht genau weisst, welchen Streifen du hast, starte mit den empfohlenen Einstellungen. Du kannst auch mit den schlechtesten Werten rechnen, um die Robustheit deines Setups zu pruefen.",
    unknownOption: "Unbekannte Option. Aktualisiere diese Komponente aus der aktuellen Vorlage.",
    fields: {
      supplyResistance: "Positiver Pfad / V+ Widerstand",
      gndResistance: "Negativer Pfad / GND Widerstand",
      currentCurve: "LED-Stromkennlinie"
    },
    resistance: {
      typical_10mm: {
        name: "Typischer Streifen 10 mm Breite",
        description: "Typischer Kupferpfad fuer einen 10-mm-LED-Streifen: 0,12 Ohm pro Meter."
      },
      fair_10mm: {
        name: "Fairer Streifen 10 mm Breite",
        description: "Fairer Kupferpfad fuer einen 10-mm-LED-Streifen: 0,14 Ohm pro Meter."
      },
      typical_12mm_144LPM: {
        name: "Typischer Streifen 12 mm (144 LED/m)",
        description: "Typischer Kupferpfad fuer einen 12-mm-LED-Streifen mit 144 LEDs pro Meter: 0,06 Ohm pro Meter."
      },
      good_10mm: {
        name: "Guter Streifen 10 mm Breite",
        description: "Besserer Kupferpfad fuer einen 10-mm-LED-Streifen: 0,09 Ohm pro Meter."
      },
      poor_10mm: {
        name: "Schlechter Streifen 10 mm Breite",
        description: "Hoeherer Widerstand fuer einen schwachen 10-mm-LED-Streifen: 0,24 Ohm pro Meter."
      },
      medium_10mm: {
        name: "Mittlerer Streifen 10 mm Breite",
        description: "Mittlerer Kupferpfad fuer einen 10-mm-LED-Streifen: 0,18 Ohm pro Meter."
      },
      typical_3mm: {
        name: "Typischer Streifen 3 mm Breite",
        description: "Typischer Kupferpfad fuer einen 3-mm-LED-Streifen: 0,39 Ohm pro Meter."
      },
      narrow_fcob_path_good: {
        name: "Guter schmaler FCOB-Pfad",
        description: "Guter Kupferpfad fuer einen FCOB-Streifen (schmale Seite, geteilt mit Datenpfad): 0,12 Ohm pro Meter."
      },
      narrow_fcob_path_typical: {
        name: "Typischer schmaler FCOB-Pfad",
        description: "Typischer Kupferpfad fuer einen FCOB-Streifen (schmale Seite, geteilt mit Datenpfad): 0,16 Ohm pro Meter."
      },
      narrow_fcob_path_bad: {
        name: "Schlechter schmaler FCOB-Pfad",
        description: "Hoeherer Widerstand fuer einen FCOB-Streifen (schmale Seite, geteilt mit Datenpfad): 0,22 Ohm pro Meter."
      },
      bright_fcob_path_good: {
        name: "Guter High-Power-FCOB-Pfad",
        description: "Guter Kupferpfad fuer einen FCOB-Streifen (breite, voll genutzte Seite): 0,06 Ohm pro Meter."
      },
      bright_fcob_path_typical: {
        name: "Typischer High-Power-FCOB-Pfad",
        description: "Typischer Kupferpfad fuer einen FCOB-Streifen (breite, voll genutzte Seite): 0,08 Ohm pro Meter."
      },
      bright_fcob_path_bad: {
        name: "Schlechter High-Power-FCOB-Pfad",
        description: "Hoeherer Widerstand fuer einen FCOB-Streifen (breite, voll genutzte Seite): 0,20 Ohm pro Meter."
      }
    },
    currentCurve: {
      ws2814_24v_typical: {
        name: "Typische WS2814 24 V",
        description: "Typische spannungsabhaengige WS2814-24-V-Stromkennlinie."
      },
      ws2812b_5v_typical: {
        name: "WS2812B 5 V (typisch)",
        description: "WS2812B RGB 5 V, LED-Groesse 5050, typische Version."
      },
      ws2812b_5v_good: {
        name: "WS2812B 5 V (gut)",
        description: "WS2812B RGB 5 V, LED-Groesse 5050, gute/neue Version (verbesserte Farbstabilitaet)."
      },
      ws2812b_eco_5v_typical: {
        name: "WS2812B ECO 5 V (typisch)",
        description: "WS2812B RGB ECO 5 V, LED-Groesse 5050, typische Version."
      },
      sk6812_5v_typical: {
        name: "SK6812 5 V RGBW (typisch)",
        description: "SK6812 RGBW 5 V, LED-Groesse 5050, typische Version."
      },
      ws2811_24v_typical: {
        name: "WS2811 24 V (typisch)",
        description: "WS2811 RGB 24 V, LED-Groesse 5050, typische Version."
      },
      ws2814_12v_typical: {
        name: "WS2814 12 V (typisch)",
        description: "WS2812B RGBW 12 V, LED-Groesse 5050, typische Version."
      },
      ws28xx_fcob_rgb_24v_720lpm_typical: {
        name: "WS28xx FCOB RGB 24 V, 720 LEDs/m (typisch)",
        description: "WS28xx FCOB RGB 24 V, 720 LEDs/m, 20 logische LEDs/m, typische Version."
      },
      ws28xx_fcob_rgb_12v_720lpm_typical: {
        name: "WS28xx FCOB RGB 12 V, 720 LEDs/m (typisch)",
        description: "WS28xx FCOB RGB 12 V, 720 LEDs/m, 20 logische LEDs/m, typische Version."
      },
      ws28xx_fcob_rgbw_24v_784lpm_typical: {
        name: "WS28xx FCOB RGBW 24 V, 784 LEDs/m (typisch)",
        description: "WS28xx FCOB RGB 24 V, 784 LEDs/m, 14 logische LEDs/m, typische Version."
      },
      sk6812_fcob_rgb_5v_240lpm_typical: {
        name: "SK6812 FCOB RGB 5 V, 240 LEDs/m (typisch)",
        description: "SK6812 FCOB RGB 5 V, 240 LEDs/m, 80 logische LEDs/m, typische Version."
      },
      apa102_5v_typical: {
        name: "APA102 5 V (typisch)",
        description: "APA102 RGB 5 V, LED-Groesse 5050, typische Version."
      },
      ws2818_12v_typical: {
        name: "WS2818 12 V (typisch)",
        description: "WS2818 RGB 12 V, LED-Groesse 5050, typische Version."
      },
      ws2805_12v_typical: {
        name: "WS2805 12 V (typisch)",
        description: "WS2805 RGBW 12 V, LED-Groesse 5050, typische Version."
      },
      ws2805_24v_typical: {
        name: "WS2805 24 V (typisch)",
        description: "WS2805 RGBW 24 V, LED-Groesse 5050, typische Version."
      },
      ws2813_5v_typical: {
        name: "WS2813 5 V (typisch)",
        description: "WS2813 RGB 5 V, LED-Groesse 5050, typische Version."
      },
      ws2815_12v_typical: {
        name: "WS2815 12 V (typisch)",
        description: "WS2815 RGB 12 V, LED-Groesse 5050, typische Version."
      }
    }
  },
  analogLedSimulationOptions: {
    title: "Analoge LED-Simulation",
    recommended: "empfohlen",
    resetDefaults: "Auf Defaults zuruecksetzen",
    whyButton: "Warum?",
    whyTitle: "Warum gibt es Optionen?",
    whyExplanation: "Analoge LED-Streifen unterscheiden sich je nach Hersteller und Charge in ihren elektrischen Eigenschaften. Mit den Optionen koennen Sie Widerstandswerte und LED-Typen an Ihren konkreten Streifen anpassen. Wenn Sie unsicher sind, verwenden Sie die empfohlenen Werte.",
    fields: {
      supplyResistance: "Versorgungspfad-Widerstand (Ohm/m)",
      redResistance: "Rot-Kanal-Widerstand (Ohm/m)",
      greenResistance: "Gruen-Kanal-Widerstand (Ohm/m)",
      blueResistance: "Blau-Kanal-Widerstand (Ohm/m)",
      warmWhiteResistance: "Warmweiss-Kanal-Widerstand (Ohm/m)",
      whiteResistance: "Weiss-Kanal-Widerstand (Ohm/m)",
      redSeriesResistance: "Rot LED-Vorwiderstand (Ohm)",
      greenSeriesResistance: "Gruen LED-Vorwiderstand (Ohm)",
      blueSeriesResistance: "Blau LED-Vorwiderstand (Ohm)",
      warmWhiteSeriesResistance: "Warmweiss LED-Vorwiderstand (Ohm)",
      whiteSeriesResistance: "Weiss LED-Vorwiderstand (Ohm)",
      redCurrentCurve: "Rot LED-Typ",
      greenCurrentCurve: "Gruen LED-Typ",
      blueCurrentCurve: "Blau LED-Typ",
      warmWhiteCurrentCurve: "Warmweiss LED-Typ",
      whiteCurrentCurve: "Weiss LED-Typ",
      segmentsPerMeter: "Segmente pro Meter",
      ledsInSeriesPerSegmentAndColor: "LEDs in Reihe pro Segment"
    },
    currentCurve: {
      white_SMD_LED_2835: {
        name: "Weisse SMD 2835 LED",
        description: "Typische weisse SMD LED 2.8x3.5 mm Gr\xF6\xDFe"
      },
      red_SMD_RGBWW_LED_5050: {
        name: "Rote SMD in RGBWW 5050 LED",
        description: "Typische rote SMD in einer RGBWW LED 5x5 mm Gr\xF6\xDFe"
      },
      green_SMD_RGBWW_LED_5050: {
        name: "Gruene SMD in RGBWW 5050 LED",
        description: "Typische gruene SMD 5050 in einer RGBWW LED 5x5 mm Gr\xF6\xDFe"
      },
      blue_SMD_RGBWW_LED_5050: {
        name: "Blaue SMD in RGBWW 5050 LED",
        description: "Typische blaue SMD 5050 in einer RGBWW LED 5x5 mm Gr\xF6\xDFe"
      },
      white_SMD_RGBWW_LED_5050: {
        name: "Weisse SMD in RGBWW 5050 LED",
        description: "Typische weisse SMD in einer RGBWW LED 5x5 mm Gr\xF6\xDFe"
      },
      warmWhite_SMD_RGBWW_LED_5050: {
        name: "Warmweisse SMD in RGBWW 5050 LED",
        description: "Typische warmweisse SMD 5050 in einer RGBWW LED 5x5 mm Gr\xF6\xDFe"
      }
    }
  },
  componentEditor: {
    title: "Komponenten-Editor",
    valid: "gueltig",
    invalid: "ungueltig",
    actions: {
      new: "Neu",
      openCore: "Eingebaute Komponente oeffnen",
      openLocal: "Lokalen Entwurf oeffnen",
      saveLocal: "Lokal als Entwurf speichern",
      importJson: "JSON importieren",
      exportJson: "JSON exportieren",
      backToDesigner: "Zurueck zum Designer",
      saveLocalComponent: "Als lokale Komponente speichern",
      openLocalComponent: "Lokale Komponente oeffnen",
      addHandle: "Anschluss hinzufuegen",
      deleteHandle: "Anschluss loeschen",
      addField: "Feld hinzufuegen",
      deleteField: "Feld loeschen",
      addOption: "Option hinzufuegen",
      addHideCondition: "Bedingung hinzufuegen",
      addTableRow: "Zeile hinzufuegen",
      undo: "Rueckgaengig (Strg+Z)",
      redo: "Wiederherstellen (Strg+Shift+Z)",
      addConnection: "Verbindung hinzufuegen",
      deleteConnection: "Verbindung loeschen",
      addSimulationElement: "Simulationselement hinzufuegen",
      deleteSimulationElement: "Simulationselement loeschen",
      addSimulationPort: "Simulationsport hinzufuegen",
      deleteSimulationPort: "Simulationsport loeschen",
      uploadImage: "Bild hochladen",
      removeEmbeddedImage: "Eingebettetes Bild entfernen"
    },
    tabs: {
      basics: "Stammdaten",
      geometry: "Geometrie",
      handles: "Anschluesse",
      fields: "Parameter-Eingabefelder",
      connections: "Verbindungen",
      simulation: "Simulationseinstellungen",
      runtime: "Runtime"
    },
    fields: {
      id: "Komponenten-ID",
      version: "Version",
      name: "Name",
      descriptionShort: "Kurzbeschreibung",
      description: "Beschreibung",
      group: "Gruppe",
      showName: "Name anzeigen",
      imageUrl: "Bild-URL",
      imageUrlHint: "Gib eine Bild-URL ein oder lade ein Bild hoch (wird eingebettet).",
      imageWidth: "Komponentenbreite (px)",
      imageHeight: "Komponentenh\xF6he (px)",
      rotation: "Rotation",
      borderWidth: "Randbreite",
      lengthStep: "Physikalischer Laengenschritt",
      rotatable: "Drehbar",
      resizableX: "X skalierbar",
      resizableY: "Y skalierbar",
      noBackgroundImage: "Kein Hintergrundbild",
      handleId: "Pin-ID",
      handleType: "Pin-Typ",
      functions: "Funktionen",
      vout: "Max. Ausgangsspannung",
      voutDependency: "Ausgangsspannung uebernehmen von",
      relatedToHandle: "Pins, die eine logische Pingruppe bilden (z. B. Verweis auf naechsten Supply-Pin beim GND-Pin)",
      borderColor: "Randfarbe",
      borderType: "Randtyp",
      borderLineWidth: "Randbreite",
      borderRadius: "Eckenradius",
      borderTypes: {
        solid: "Durchgezogen",
        dashed: "Gestrichelt",
        dotted: "Gepunktet",
        double: "Doppelt",
        none: "Kein Rahmen",
        transparent: "Transparent"
      },
      hideConditions: "Ausblendbedingungen",
      hideConditionField: "Feld",
      hideConditionValues: "Werte zum Ausblenden",
      handleX: "Position X",
      handleY: "Position Y",
      handleWidth: "Pin-Breite",
      handleHeight: "Pin-H\xF6he",
      xalign: "Horizontale Ausrichtung",
      yalign: "Vertikale Ausrichtung",
      postype: "Startpunkt der Leitung",
      postypeOptions: {
        centered: "Zentriert",
        top: "Oben",
        bottom: "Unten",
        left: "Links",
        right: "Rechts"
      },
      position: "Seite",
      positionOptions: {
        left: "Links",
        right: "Rechts",
        top: "Oben",
        bottom: "Unten"
      },
      fieldId: "Feld-ID",
      fieldType: "Feldtyp",
      fieldTypes: {
        number: "Nummer",
        select: "Optionswahl"
      },
      fieldValue: "Wert",
      fieldMin: "Minimum",
      fieldMax: "Maximum",
      fieldStep: "Schrittweite",
      fieldWidth: "Feldbreite",
      unit: "Einheit",
      selectedValue: "Ausgewaehlter Wert",
      optionValue: "Wert",
      optionLabel: "Bezeichnung",
      optionX: "Position X",
      optionY: "Position Y",
      optionImage: "Bild",
      tableBy: "Suche ueber",
      tableDefault: "Standard",
      tableKey: "Schluessel",
      connectionKind: "Verbindungsart",
      connectionKinds: {
        short: "Kurzschluss",
        fuse: "Sicherung"
      },
      fuseId: "Referenzierte Eingabefeld",
      nominalCurrent: "Nennstrom (A)",
      nominalCurrentField: "Nennstrom-Feld",
      nominalCurrentValue: "Festwert",
      nominalCurrentFromField: "Aus Feld",
      fromHandle: "Von Anschluss",
      toHandle: "Zu Anschluss",
      elementId: "Element-ID",
      elementType: "Elementtyp",
      portId: "Port-ID",
      portType: "Port-Typ",
      portHandleId: "Anschluss",
      portPositiveTerminal: "Positiver Terminal",
      portNegativeTerminal: "Negativer Terminal",
      applyNodeResizer: "Node-Resizer aktivieren",
      putToBackground: "In den Hintergrund",
      onlyBorder: "Nur Rand",
      changableColor: "Farbe aenderbar",
      color: "Farbe",
      changableTextColor: "Textfarbe aenderbar",
      textColor: "Textfarbe",
      infoText: "Infotext",
      infoTextSize: "Infotext-Groesse",
      infoTextFontFamily: "Schriftart",
      infoTextBold: "Fetter Infotext",
      infoTextAlign: "Textausrichtung",
      inputFieldsBox: "Eingabefelder-Box",
      inputFieldsBoxBorderType: "Rahmentyp",
      inputFieldsBoxBorderColor: "Rahmenfarbe",
      inputFieldsBoxBackgroundColor: "Hintergrundfarbe",
      noBackgroundImageURL: "Kein Hintergrundbild (Runtime)",
      wireInfoForNodeId: "Kabelinfo-Knoten-ID",
      correspondingWireSelected: "Entsprechende Leitung markieren",
      ledSimulationOptions: "LED-Simulationsoptionen",
      ledSimulationOptionValues: "LED-Simulationswerte"
    },
    tooltips: {
      vout: "Maximale generierte Ausgangsspannung (fuer Ausgaenge).",
      voutDependency: "Ausgangsspannung wird von einem anderen Pin (z.B. Versorgungseingang) uebernommen und ist kein fester Wert. Gegenseitig ausschliessend mit max. Ausgangsspannung.",
      toleranceMin: "Min. anliegende Spannung",
      toleranceMax: "Max. anliegende Spannung",
      imax: "Max. Dauerstrom",
      crossSectionAbsolute: "Fehlergrenze",
      crossSectionWarning: "Warngrenze",
      crossSectionGroup: "Maximal erlaubter Querschnitt der angebundenen Leitung",
      repeated: "Dieser Pin wird pro physikalischem Segment wiederholt.",
      repeatAtFirst: "Pin nur im ersten Segment wiederholen.",
      mustBeConnected: "Muss immer verbunden sein",
      changeColorAutomatically: "Die Randfarbe dieses Pins wird automatisch von der Leitung uebernommen.",
      internallyProtected: "Dieser Pin ist intern abgesichert (z. B. kurzschlussfest).",
      controllableBy: "Dieser Ausgang wird elektrisch durch einen anderen Pin gesteuert (z. B. Relaisausgang durch Steuereingang).",
      preferredLineWidth: "Initial gesetzte Linienbreite (px)",
      postype: "Wo die Wire an diesem Pin beginnt. 'Zentriert' startet in der Mitte, andere Optionen am Rand. Sollte mit der Verbindungsausgangsrichtung uebereinstimmen.",
      preferredLineDirection: "Ausgangsrichtung der Verbindung",
      preferredLineDirections: {
        up: "Nach oben",
        down: "Nach unten",
        left: "Nach links",
        right: "Nach rechts"
      },
      hideConditions: "Bedingungen, unter denen dieser Anschluss ausgeblendet wird.",
      hide: "Feld im Nicht-Bearbeitungs-Modus verstecken.",
      showNameIfSelected: "Feldnamen nur anzeigen, wenn das Feld ausgewaehlt ist.",
      displayName: "Feldnamen im Komponenten-Label anzeigen.",
      customImage: "Benutzerdefiniertes Bild anstelle des Standard-Steuerelements verwenden.",
      nudgeHint: "Um 1 px verschieben (Shift gedrueckt halten fuer 10 px)"
    },
    fieldUi: {
      displayName: "Name anzeigen",
      hide: "Ausblenden",
      showNameIfSelected: "Name nur wenn ausgew\xE4hlt",
      customImage: "Eigenes Bild"
    },
    editorModes: {
      ui: "UI",
      json: "JSON",
      label: "Modus",
      simple: "Einfach",
      advanced: "Erweitert",
      full: "Vollst\xE4ndig"
    },
    labels: {
      unnamed: "Ohne Namen",
      terminals: "Terminals",
      parameters: "Parameter",
      simulationPorts: "Ports",
      translations: "Uebersetzungen",
      done: "Fertig",
      positionAndSize: "Position und Groesse",
      inputFieldsBox: "Eingabefelder-Box",
      ledSimulationOptions: "Digitale LED-Simulationsoptionen",
      analogLedSimulationOptions: "Analoge LED-Simulationsoptionen",
      simulationOptions: "Simulationsoptionen",
      runtimeDisplay: "Anzeige",
      runtimeInfoText: "Infotext (nur fuer Komponente InfoText)",
      runtimeLineBox: "Rahmenfarbe (nur fuer Komponente Zeichnungselement)",
      runtimeLayout: "Layout",
      runtimeConnection: "Verbindung (nur fuer Komponente WireInfo)",
      globalJson: "Komplettes Komponenten-JSON",
      handleIdentity: "Identitaet",
      handleBorder: "Rahmen",
      electricalLimits: "Elektrische Grenzwerte",
      handleBehavior: "Verhalten",
      lineRouting: "Angeschlossene Verbindung",
      pinRelations: "Pin-Beziehungen (elektrisch)",
      resizableGroup: "Fuer Komponenten, die ihre Groesse aendern (z. B. LED-Streifen)",
      hideConditionHint: "Der Anschluss wird ausgeblendet, wenn das ausgewaehlte Feld einen der angegebenen Werte hat.",
      tableLookup: "Tabellen-Suche",
      fieldIdentity: "Feldidentitaet",
      numericRange: "Numerischer Bereich",
      uiOptions: "UI-Optionen",
      connectionLabel: "Verbindung",
      fuseProperties: "Sicherungseigenschaften"
    },
    sections: {
      applyHandles: "Anschluesse anwenden",
      applyFields: "Felder anwenden",
      applyConnections: "Verbindungen anwenden",
      applySimulation: "Simulation anwenden",
      applyRuntime: "Runtime anwenden",
      applyGlobalJson: "Komplettes JSON anwenden",
      handlesDescription: "Bearbeite die Anschluesse als Schema-JSON. Die Validierung prueft IDs, Groessen, Funktionen, Hide-Conditions und Referenzen.",
      fieldsDescription: "Bearbeite Nummern- und Auswahlfelder als Schema-JSON. Auswahloptionen koennen optionale Bilddefinitionen enthalten.",
      connectionsDescription: "Bearbeite interne Short- und Fuse-Verbindungen als Schema-JSON.",
      simulationDescription: "Bearbeite die Simulationsdefinition als Schema-JSON, oder nutze null fuer keine Simulationsdaten.",
      runtimeDescription: "Bearbeite bestehende reine Runtime-UI-Optionen als Schema-JSON, oder nutze null wenn keine benoetigt werden."
    },
    handleFunctions: {
      dig_in: "Digital-Eingang",
      dig_out: "Digital-Ausgang",
      dig_clock_in: "Clock-Eingang",
      dig_clock_out: "Clock-Ausgang",
      dig_backup_in: "Backup-Eingang",
      dig_backup_out: "Backup-Ausgang",
      not_connected: "Nicht verbunden",
      passive: "Passiv",
      an_in: "Analog-Eingang",
      an_out: "Analog-Ausgang",
      rst: "Reset",
      suppl_in: "Versorgung Eingang",
      suppl_out: "Versorgung Ausgang",
      gnd: "Masse (GND)",
      usb_full: "USB (Daten+Power)",
      usb_power_out: "USB-Stromausgang",
      suppl_conn: "Versorgungsverbindung",
      general_conn: "Allgemeine Verbindung",
      pe_in: "Schutzleiter Eingang",
      pe_out: "Schutzleiter Ausgang",
      neutral_in: "Neutralleiter Eingang",
      neutral_out: "Neutralleiter Ausgang",
      line_in: "Phase Eingang",
      line_out: "Phase Ausgang",
      an_common: "Analog Common",
      audio_in: "Audio-Eingang",
      audio_out: "Audio-Ausgang",
      eth: "Ethernet-Verbindung",
      rs485_A: "RS-485 Linie A",
      rs485_B: "RS-485 Linie B",
      pwm_in_R: "Analoges LED PWM Rot",
      pwm_in_G: "Analoges LED PWM Gr\xFCn",
      pwm_in_B: "Analoges LED PWM Blau",
      pwm_in_W: "Analoges LED PWM Wei\xDF",
      pwm_in_WW: "Analoges LED PWM Warmwei\xDF",
      pwm_out: "PWM Ausgang"
    },
    simulationElementTypes: {
      resistor: "Widerstand",
      shortBridge: "Kurzschlussbr\xFCcke",
      voltageSource: "Spannungsquelle",
      currentSource: "Stromquelle",
      constantPowerSink: "Konstantlast",
      fuse: "Sicherung",
      digitalLed: "Digitale LED",
      dcdcConverter: "DC/DC-Wandler",
      diode: "Diode",
      analogLed: "Analoge LED"
    },
    simulationTerminals: {
      a: "A",
      b: "B",
      positive: "Positiv",
      negative: "Negativ",
      supplyIn: "V+ Eingang",
      supplyOut: "V+ Ausgang",
      gndIn: "GND Eingang",
      gndOut: "GND Ausgang",
      inPositive: "Eingang +",
      inNegative: "Eingang -",
      outPositive: "Ausgang +",
      outNegative: "Ausgang -",
      anode: "Anode",
      cathode: "Kathode"
    },
    simulationParameters: {
      resistanceOhm: "Widerstand (Ohm)",
      voltageV: "Spannung (V)",
      currentLimitA: "Stromgrenze (A)",
      voltageDropPctAt150Current: "Spannungsabfall in % bei 150% \xDCberstrom",
      currentA: "Strom (A)",
      powerW: "Leistung (W)",
      minVoltageV: "Min. Spannung (V)",
      nominalCurrentA: "Nennstrom (A)",
      supplyResistanceOhm: "V+ Widerstand (Ohm)",
      gndResistanceOhm: "GND Widerstand (Ohm)",
      ledType: "LED-Typ",
      ledsPerMeter: "LEDs pro Meter",
      physLedsPerLogicLed: "Phys. LEDs pro log. LED",
      currentCurve: "Stromkennlinie",
      outputVoltageV: "Ausgangsspannung (V)",
      efficiency: "Wirkungsgrad",
      outputCurrentLimitA: "Ausgangsstromgrenze (A)",
      forwardVoltageV: "Vorw\xE4rtsspannung (V)"
    },
    portTypes: {
      usbPowerPair: "USB-Strompaar"
    },
    preview: {
      title: "Vorschau",
      selectedHandle: "Ausgewaehlter Anschluss",
      selectHandle: "Anschluss auswaehlen",
      nudge: "Um 1 px verschieben"
    },
    validation: {
      title: "Validierung",
      noIssues: "Keine Validierungsprobleme.",
      severity: "Schweregrad",
      path: "Pfad",
      message: "Meldung",
      actions: "Aktionen",
      navigateUi: "Im Editor anzeigen",
      navigateJson: "Im JSON anzeigen",
      navigationTargetMissing: "Der betroffene Eintrag existiert nicht mehr.",
      navigationJsonTargetMissing: "Die genaue JSON-Position wurde nicht gefunden.",
      severityLevels: {
        error: "Fehler",
        warning: "Warnung"
      },
      issueMessages: {
        schemaVersion: "Nur Komponenten-schemaVersion 1 wird unterstuetzt.",
        componentIdRequired: "Komponenten-ID ist erforderlich.",
        componentVersionPositive: "Die Komponenten-Version muss eine positive Ganzzahl sein.",
        displayNameRequired: "Anzeigename ist erforderlich.",
        descriptionShortRequired: "Kurzbeschreibung ist erforderlich.",
        imageUrlOrAssetRequired: "Das Bild braucht entweder url oder assetId.",
        imageSizePositive: "Bildbreite und Bildhoehe muessen positiv sein.",
        handleNameRequired: "Anschlussname ist erforderlich.",
        handleSizePositive: "Anschlussbreite und Anschlusshoehe muessen positiv sein.",
        imaxNonNegative: "Imax muss eine nicht-negative Zahl sein.",
        maxCrossSectionAbsoluteNonNegative: "maxCrossSectionAbsolute muss eine nicht-negative Zahl sein.",
        maxCrossSectionWarningNonNegative: "maxCrossSectionWarning muss eine nicht-negative Zahl sein.",
        maxCrossSectionWarningSmaller: "maxCrossSectionWarning muss kleiner als maxCrossSectionAbsolute sein.",
        fieldNameRequired: "Feldname ist erforderlich.",
        numberFieldMinMax: "Beim Zahlenfeld muss min kleiner oder gleich max sein.",
        selectedValueExists: "Der ausgewaehlte Wert muss in den Optionen vorhanden sein.",
        portTerminalsDifferent: "Port-Terminals muessen unterschiedlich sein.",
        assetSizeLimit: "Eingebettete Assets sind auf 256 kB begrenzt.",
        duplicateId: 'Doppelte {{label}}-ID "{{id}}".',
        idRequired: "{{label}}-ID ist erforderlich.",
        unknownComponentGroup: 'Unbekannte Komponentengruppe "{{value}}".',
        referencedAssetMissing: 'Referenziertes Asset "{{id}}" wurde in assets nicht gefunden.',
        unknownHandleFunction: 'Unbekannte Anschlussfunktion "{{value}}".',
        unknownHandle: 'Unbekannter Anschluss "{{id}}".',
        unknownField: 'Unbekanntes Feld "{{id}}".',
        unknownSelectField: 'Unbekanntes Auswahlfeld "{{id}}".',
        unknownSimulationPortType: 'Unbekannter Simulationsport-Typ "{{value}}".',
        unknownSimulationElementType: 'Unbekannter Simulationselement-Typ "{{value}}".'
      }
    },
    messages: {
      savedLocal: "Komponentenentwurf lokal gespeichert.",
      savedLocalComponent: "Lokale Komponente gespeichert.",
      noDrafts: "Keine Entw\xFCrfe",
      deleteDraftConfirm: "Diesen Entwurf l\xF6schen?",
      saveLocalComponentFailed: "Lokale Komponente konnte nicht gespeichert werden.",
      saveLocalIdMissing: "Komponenten-ID darf nicht leer sein.",
      saveLocalIdConflictCore: "Eine eingebaute Komponente mit dieser ID existiert bereits.",
      saveLocalIdConflictLocal: "Eine andere lokale Komponente mit dieser ID existiert bereits.",
      imported: "Komponentenpaket importiert.",
      importFailed: "Komponentenpaket konnte nicht importiert werden.",
      invalidJson: "Ungueltiges JSON",
      noHandles: "Noch keine Anschluesse vorhanden. Fuege einen Anschluss hinzu, um seine Eigenschaften zu bearbeiten.",
      noFields: "Noch keine Felder vorhanden. Fuege ein Feld hinzu, um seine Eigenschaften zu bearbeiten.",
      noOptions: "Noch keine Optionen definiert. Fuege eine Option hinzu, um zu beginnen.",
      duplicateValue: "Doppelter Wert",
      noConnections: "Noch keine Verbindungen vorhanden. Fuege eine Verbindung hinzu, um ihre Eigenschaften zu bearbeiten.",
      noSimulationElements: "Noch keine Simulationselemente vorhanden. Fuege ein Simulationselement hinzu, um seine Eigenschaften zu bearbeiten.",
      noSimulationPorts: "Noch keine Simulationsports vorhanden.",
      imageUploadFailed: "Bild konnte nicht geladen werden.",
      complexRuntimeHint: "Komplexe Runtime-Optionen (LED-Simulation, Eingabefelder-Box) befinden sich jetzt in ihren jeweiligen Tabs.",
      inputFieldsBoxHint: "Position und Styling der Eingabefelder-Box werden unten konfiguriert.",
      noLedSimulationOptions: "Keine digitalen LED-Simulationsoptionen definiert.",
      noAnalogLedSimulationOptions: "Keine analogen LED-Simulationsoptionen definiert.",
      globalJsonHint: "Bearbeite die komplette Komponentendefinition als JSON. Aenderungen gelten fuer alle Tabs.",
      assetList: "Assets",
      assetListHint: "Alle eingebetteten Assets in diesem Paket. Assets koennen per ID aus dem Hauptbild oder Select-Option-Bildern referenziert werden.",
      noAssets: "Keine Assets. Lade ein Bild hoch, um es einzubetten.",
      assetUsedAsMainImage: "Hauptbild",
      deleteAssetConfirm: "Dieses Asset loeschen? Referenzen werden unterbrochen.",
      unsavedChangesTitle: "Ungespeicherte Aenderungen",
      unsavedChangesConfirm: "Du hast ungespeicherte Aenderungen. Willst du diese verwerfen und die neue Komponente laden?",
      discardChanges: "Aenderungen verwerfen",
      keepEditing: "Weiter bearbeiten",
      editSchemas: "Schemas bearbeiten",
      ledSimSchemaHint: "Bearbeite die verfuegbaren Optionen pro Simulationsschluessel. Werte sind Options-IDs (z.B. 'typical_10mm').",
      analogSimSchemaHint: "Bearbeite die Eingabedefinitionen pro Simulationsschluessel. 'Kind' bestimmt den Eingabetyp (resistanceOhm, currentCurve, integer usw.)."
    },
    autosave: {
      title: "Automatisch gespeicherter Entwurf gefunden",
      restore: "Fortsetzen",
      discard: "Neue Komponente starten",
      componentLabel: "Komponente",
      savedAt: "Gespeichert am"
    }
  },
  popover: {
    selectWireLength: "Kabell\xE4nge ausw\xE4hlen (physikalisch):",
    selectWireCrossSection: "Kabelquerschnitt ausw\xE4hlen (physikalisch):",
    selectWireWidth: "Kabelbreite ausw\xE4hlen (f\xFCr Zeichnung):",
    startConnection: "W\xE4hlen Sie den Start-Pin/Anschluss f\xFCr die Verbindung:",
    closeConnection: "Verbindung zu diesem Pin/Anschluss abschliessen:"
  },
  select: {
    startConnection: "Pin/Anschluss w\xE4hlen",
    closeConnection: "Pin/Anschluss w\xE4hlen"
  },
  message: {
    startPinSelected: "Pin/Anschluss gew\xE4hlt. Jetzt Ziel-Pin/Anschluss w\xE4hlen",
    closePinSelected: "Die Verbindung wurde erstellt.",
    startPinFirst: "Bitte erst ein Start-Pin/Anschluss w\xE4hlen!",
    theSamePin: "Start-Pin/Anschluss und Ziel-Pin/Anschluss sind gleich!",
    compAddSuccess: "Zum Diagram hinzugef\xFCgt!",
    loadModelSuccess: "Das WLED-Verdrahtungsmodell wurde erfolgreich geladen!",
    loadModelSuccessShort: "Erfolg",
    loadingModel: "Verdrahtungsmodell wird aus Dateilink geladen ...",
    loadModelError: "Das WLED-Verdrahtungsmodell kann nicht geladen werden. M\xF6glicherweise ist dieser Link nicht mehr g\xFCltig.",
    loadModelErrorShort: "Fehler",
    loadModelWrongLink: "Der Link ist nicht korrekt! Bitte \xFCberpr\xFCfen.",
    saveModelSuccess: "Modell gespeichert.",
    saveModelDownloadStarted: "Modelldownload gestartet.",
    saveModelError: "Das Modell konnte nicht gespeichert werden.",
    componentUpdatesApplied: "Die \xC4nderungen wurden angewendet. Bitte \xFCberpr\xFCfe diese Komponente.",
    componentUpdatesAppliedShort: "Updates angewendet",
    componentUpdatesAvailableTitle: "Komponenten-Updates verf\xFCgbar",
    componentUpdatesAvailableDescription: "{{count}} Komponente(n) in diesem Diagramm k\xF6nnen auf die aktuelle Vorlage aktualisiert werden. Jetzt alle Komponenten aktualisieren?",
    componentUpdatesApplyAll: "Alle aktualisieren",
    componentUpdatesSkip: "Nicht aktualisieren",
    componentUpdatesAllApplied: "{{count}} Komponenten-Update(s) wurden angewendet.",
    componentUpdatesPinGeometryHint: "Einige Bauteile haben neue Bilder bekommen. Dabei k\xF6nnen sich Anschlusspunkte leicht verschoben haben. Betroffene Verbindungen werden nach dem Update farbig markiert: bitte pr\xFCfen und bei Bedarf nachziehen.",
    componentUpdatesSkipRemembered: "\u201ENicht aktualisieren\u201C wird im Diagramm gespeichert. Erneut gefragt wird erst, wenn es neuere Vorlagen gibt. Einzelne Komponenten lassen sich weiterhin in ihren Infos mit \u201EDiese Komponente aktualisieren\u201C aktualisieren.",
    componentUpdatesWiresMovedTitle: "Verbindungen pr\xFCfen",
    componentUpdatesWiresMoved: "{{count}} Verbindung(en) sind farbig markiert, weil sich ihr Anschlusspunkt verschoben hat. Bitte pr\xFCfen und bei Bedarf nachziehen.",
    componentUpdatesClearMarks: "Markierung entfernen",
    componentImportTitle: "Komponentenmodell",
    componentImportDescription: "Der Link enth\xE4lt ein Komponentenmodell:",
    componentImportQuestion: "M\xF6chten Sie diese Komponente zu Ihren benutzerdefinierten Komponenten hinzuf\xFCgen?",
    componentImportAdd: "Hinzuf\xFCgen",
    componentImportSuccess: "Komponente zu benutzerdefinierten Komponenten hinzugef\xFCgt.",
    componentImportValidationFailed: "Das Komponentenmodell ist ung\xFCltig und wurde nicht gespeichert.",
    componentImportSaveFailed: "Das Komponentenmodell konnte nicht gespeichert werden.",
    componentImportConflictTitle: "Komponente existiert bereits",
    componentImportConflictDescription: 'Eine benutzerdefinierte Komponente mit der ID "{{id}}" existiert bereits. M\xF6chten Sie eine neue Kopie erstellen?'
  },
  sidebar: {
    components: {
      title: "Komponenten",
      searchPlaceholder: "Komponenten suchen...",
      allGroups: "Alle",
      noResults: "Keine Komponente gefunden",
      popoverTitle: "Komponenten-Info",
      addButtonText: "Zum Diagramm zuf\xFCgen",
      updateButtonText: "Diese Komponente aktualisieren",
      updatePopoverTitle: "\xC4nderungen an dieser Komponente",
      applyUpdatesButtonText: "\xC4nderungen anwenden",
      updateExplanation: "Diese im Diagramm verwendete Komponente hat einen \xE4lteren Stand als die aktuelle Komponente im Programm. Die folgenden \xC4nderungen k\xF6nnen \xFCbertragen werden.",
      noUpdateChanges: "Keine \xC4nderungen verf\xFCgbar.",
      updateValueMissing: "Fehlt",
      updateChangeProperty: "Eigenschaft",
      updateChangeCurrent: "Aktuell",
      updateChangeTemplate: "Vorlage",
      popoverContent: {
        whereToBuy: "Wo kaufen?",
        listOfConnections: "Liste der Pins/Anschl\xFCsse",
        listOfConnectionsHeading1: "Pin / Anschluss",
        listOfConnectionsHeading2: "Beschreibung"
      }
    },
    localComponents: {
      title: "Benutzerdefinierte Komponenten",
      edit: "Bearbeiten",
      delete: "Loeschen",
      empty: "Noch keine lokalen Komponenten.",
      deleted: "Lokale Komponente geloescht.",
      imported: "Lokale Komponente importiert.",
      importFailed: "Import fehlgeschlagen.",
      importFromDiagram: "Aus Diagramm \xFCbernehmen",
      selectComponentFirst: "Bitte w\xE4hlen Sie genau eine Komponente im Diagramm aus und klicken Sie dann erneut auf diesen Button.",
      conflictTitle: "Komponente existiert bereits",
      conflictDescription: 'Eine benutzerdefinierte Komponente mit der ID "{{id}}" existiert bereits. M\xF6chten Sie eine neue Kopie erstellen?',
      createCopy: "Neue Kopie erstellen",
      cancel: "Abbrechen",
      importSuccess: "Komponente als benutzerdefinierte Komponente gespeichert.",
      copySuccess: "Kopie als benutzerdefinierte Komponente gespeichert.",
      validationFailed: "Die Komponente hat Validierungsfehler. Bitte korrigieren Sie diese manuell im Komponenten-Editor.",
      saveFailed: "Komponente konnte nicht gespeichert werden.",
      share: "Teilen",
      shareTitle: "Komponente teilen",
      shareConfirm: "Link generieren",
      shareLink: "Ihr Link zum Teilen:",
      shareFailed: "Link konnte nicht generiert werden.",
      shareCopied: "Link in Zwischenablage kopiert.",
      close: "Schlie\xDFen",
      addShared: "Geteilte Komponente hinzuf\xFCgen",
      addSharedTitle: "Geteilte Komponente hinzuf\xFCgen",
      addSharedDescription: "Ein anderer Nutzer kann eine eigene Komponente erstellen und diese mit Ihnen teilen. F\xFCgen Sie den von ihm erstellten Link oder die ID ein:",
      addSharedInput: "Link oder ID einf\xFCgen",
      addSharedConfirm: "Hinzuf\xFCgen",
      addSharedInvalidLink: "Ung\xFCltiger Link oder ID. Bitte pr\xFCfen Sie die Eingabe.",
      addSharedInvalidComponent: "Der Link enth\xE4lt keine g\xFCltige Komponente.",
      addSharedLoadFailed: "Komponente konnte nicht geladen werden.",
      addSharedIsDiagram: "Der Link enth\xE4lt ein Diagramm, keine Komponente."
    },
    check: {
      title: "Diagramm \xFCberpr\xFCfen",
      comingSoon: "Regel-basierte \xDCberpr\xFCfung wird im Laufe 2025 implementiert. Stay tuned!",
      buttonRun: "Diagramm jetzt pruefen",
      betaNoticeTitle: "Beta-Version",
      betaNoticeDescription: "Diese Diagrammpruefung ist noch in Entwicklung. Fehlerkennungen koennen unvollstaendig oder falsch sein.",
      notChecked: "Noch keine Pruefung ausgefuehrt.",
      noIssuesTitle: "Keine Probleme gefunden",
      noIssuesDescription: "Die aktuelle Diagrammpruefung hat keine Hinweise gefunden.",
      rulesButton: "Regeln einsehen",
      rulesModalTitle: "Verwendete Pruefregeln",
      rulesModalDescription: "Diese Regeln werden aktuell bei der Diagrammpruefung angewendet.",
      issueCount: "{{count}} Ergebnis(se) gefunden",
      recommendation: "Empfehlung",
      affectedElements: "Betroffene Elemente",
      targetTypes: {
        node: "Komponente",
        edge: "Verbindung"
      },
      diagnostics: {
        modeLabel: "Diagnosemodus",
        suppressedTag: "unterdrueckt",
        specificity: "Spezifitaet {{value}}",
        suppressedBy: "Unterdrueckt durch: {{ids}}",
        mode: {
          "user-friendly": "Normal",
          diagnostic: "Alle Issues",
          "diagnostic-with-suppression-markers": "Alle + Marker"
        }
      },
      severity: {
        error: "Fehler",
        warning: "Warnung",
        info: "Hinweis"
      },
      classificationLabels: {
        gnd_net_type: "Ground",
        suppl_net_type: "DC-Versorgung",
        digital_net_type: "Digital",
        pwm_net_type: "PWM",
        analog_net_type: "Analog",
        audio_net_type: "Audio",
        eth_net_type: "Ethernet",
        usb_net_type: "USB",
        rs485_a_net_type: "RS-485 A",
        rs485_b_net_type: "RS-485 B",
        N_net_type: "Neutralleiter",
        L_net_type: "Line",
        PE_net_type: "Schutzleiter"
      },
      signalLabels: {
        digital: "Digital",
        pwm: "PWM",
        analog: "Analog",
        audio: "Audio",
        usb: "USB"
      },
      analogLedColorLabels: {
        red: "Rot",
        green: "Gruen",
        blue: "Blau",
        white: "Weiss",
        warmWhite: "Warmweiss"
      },
      mainsInputLabels: {
        line: "Line",
        neutral: "Neutral",
        pe: "PE"
      },
      rulePlaceholders: {
        signal: "Signal",
        mainsInput: "Netzspannungs"
      },
      invalidWireReasons: {
        "missing-node": "Komponente fehlt",
        "missing-handle": "Pin fehlt",
        "hidden-handle": "Pin ist ausgeblendet"
      },
      issues: {
        diagramEmpty: {
          title: "Diagramm ist leer",
          shortDescription: "Es sind noch keine Komponenten im Diagramm vorhanden.",
          description: "Die Pr\xFCfung kann erst technische Hinweise liefern, wenn Komponenten und Leitungen im Diagramm vorhanden sind.",
          recommendation: "F\xFCge zuerst Komponenten hinzu und starte die Pr\xFCfung danach erneut."
        }
      },
      rules: {
        "network-rules": {
          title: "Netzregeln",
          description: "Prueft grundlegende Fehler in component-linked Netzen.",
          issues: {
            groundMissing: {
              title: "Kein Ground-Netz verbunden",
              shortDescription: "Es gibt GND-Pins, aber kein verbundenes Ground-Netz.",
              description: "Mindestens ein GND-Pin ist im Diagramm vorhanden, aber keiner davon ist verdrahtet. Komponenten mit GND-Bezug brauchen eine gemeinsame Ground-Verbindung.",
              recommendation: "Verbinde die GND-Pins der beteiligten Komponenten miteinander."
            },
            groundMultiple: {
              title: "Mehrere getrennte Ground-Netze",
              shortDescription: "Alle GND-Verbindungen muessen zu einem gemeinsamen Ground-Netz gehoeren.",
              description: "Es wurden {{count}} getrennte Ground-Netze gefunden. Dadurch fehlt eine gemeinsame Referenz zwischen Teilen der Schaltung.",
              recommendation: "Verbinde die getrennten GND-Netze miteinander."
            },
            mainsLowVoltageMixed: {
              title: "Netzspannung und Kleinspannung verbunden",
              shortDescription: "Ein Netz verbindet L/N mit Kleinspannungs- oder Signalanschluessen.",
              description: "Das Netz enthaelt {{classifications}}. Netzspannung darf nicht mit GND, DC-Versorgung oder Signalnetzen verbunden werden.",
              recommendation: "Trenne Netzspannungsleitungen strikt von Kleinspannungs- und Signalverbindungen."
            },
            peActiveMixed: {
              title: "Schutzleiter mit aktiver Leitung verbunden",
              shortDescription: "Ein PE-Netz ist mit aktiver Versorgung oder einem Signalnetz verbunden.",
              description: "Das Netz enthaelt {{classifications}}. PE darf nicht mit L, N, DC-Versorgung oder Signalen verbunden werden.",
              recommendation: "Trenne PE von aktiven Leitern und Signalverbindungen."
            },
            rs485Mixed: {
              title: "RS-485 A und B verbunden",
              shortDescription: "Ein Netz verbindet RS-485_A mit RS-485_B.",
              description: "Die differentiellen RS-485-Leitungen A und B duerfen nicht miteinander verbunden werden.",
              recommendation: "Trenne RS485_A und RS485_B in zwei separate Netze."
            },
            mixedClassifications: {
              title: "Unterschiedliche Ausgangstypen verbunden",
              shortDescription: "Ein Netz enthaelt mehrere Netzklassen.",
              description: "Das Netz enthaelt gleichzeitig {{classifications}}. Das bedeutet, dass Ausgaenge unterschiedlicher Typen miteinander verbunden sind.",
              recommendation: "Trenne die unterschiedlichen Ausgangstypen in separate Netze."
            },
            multipleSupplySources: {
              title: "Mehrere unabhaengige Spannungsquellen verbunden",
              shortDescription: "Ein Supply-Netz enthaelt mehrere unabhaengige Spannungsquellen.",
              description: "Das Netz enthaelt {{count}} unabhaengige Spannungsquellen: {{sources}}.",
              recommendation: "Trenne die Spannungsquellen oder stelle sicher, dass nur weitergeleitete Ausgaenge im selben Netz liegen."
            },
            signalSinkWithoutSource: {
              title: "{{signal}}-Eingang ohne Quelle",
              shortDescription: "Ein {{signal}}-Eingang ist verdrahtet, aber im Netz gibt es keine passende Quelle.",
              description: "Das Netz enthaelt {{sinks}}, aber keinen passenden Ausgang fuer {{signal}}.",
              recommendation: "Verbinde den Eingang mit einem passenden Ausgang oder pruefe die Pin-Funktion der beteiligten Komponenten."
            },
            digitalSignalVoltageMismatch: {
              title: "Digitalpegel passt nicht",
              shortDescription: "Ein digitaler Eingang wird mit einer unpassenden Ausgangsspannung angesteuert.",
              description: "{{input}} erlaubt {{min}} V bis {{max}} V, ist aber mit unpassenden digitalen Ausgaengen verbunden: {{sources}}.",
              recommendation: "Verwende einen passenden Level Shifter oder verbinde den Eingang mit einem digitalen Ausgang im erlaubten Spannungsbereich."
            },
            multipleSignalSources: {
              title: "Mehrere {{signal}}-Quellen verbunden",
              shortDescription: "Ein {{signal}}-Netz enthaelt mehrere Ausgaenge.",
              description: "Das Netz verbindet mehrere {{signal}}-Quellen: {{sources}}.",
              recommendation: "Trenne die Ausgaenge voneinander, sodass pro Signalnetz nur eine Quelle angeschlossen ist."
            },
            supplyInputWithoutSource: {
              title: "Supply-Eingang ohne Spannungsquelle",
              shortDescription: "Ein Supply-Eingang ist verdrahtet, aber im Netz gibt es keine Spannungsquelle.",
              description: "Das Netz enthaelt Supply-Eingaenge ({{inputs}}), aber keinen unabhaengigen suppl_out-Ausgang.",
              recommendation: "Verbinde das Netz mit einer passenden Spannungsquelle."
            },
            supplySourceWithoutConsumer: {
              title: "Supply-Netz ohne Verbraucher",
              shortDescription: "Ein Supply-Ausgang ist verdrahtet, aber kein Supply-Eingang ist angeschlossen.",
              description: "Das Netz enthaelt eine Spannungsquelle, aber keinen erkennbaren Supply-Verbraucher.",
              recommendation: "Pruefe, ob die Versorgung zu einer Komponente mit Supply-Eingang weitergefuehrt werden soll."
            },
            supplyVoltageMismatch: {
              title: "Supply-Spannung passt nicht",
              shortDescription: "Die Spannung der Quelle passt nicht zu allen Pin-Toleranzen im Supply-Netz.",
              description: "Die Quelle liefert {{voltage}} V, aber mindestens ein angeschlossener Pin erlaubt diesen Spannungsbereich nicht: {{inputs}}.",
              recommendation: "Passe die Versorgungsspannung an oder trenne Komponenten mit unterschiedlichen Spannungsbereichen."
            },
            wireConnectedToHiddenOrMissingHandle: {
              title: "Wire zeigt auf fehlenden Pin",
              shortDescription: "Eine Verbindung endet an einem fehlenden oder ausgeblendeten Pin.",
              description: "Wire {{wire}} hat auf der Seite {{side}} den Pin {{handle}} nicht elektrisch erreicht: {{reason}}.",
              recommendation: "Verbinde das Wire neu mit einem sichtbaren, vorhandenen Pin."
            },
            mainsWireConnectedToLowVoltageComponent: {
              title: "Netzspannung an ungeeigneter Komponente",
              shortDescription: "Ein L/N/PE-Netz ist mit einem Nicht-Netzspannungsanschluss verbunden.",
              description: "{{handle}} an {{component}} liegt in einem Netzspannungsnetz, ist aber kein L/N/PE-Anschluss.",
              recommendation: "Trenne diese Verbindung und nutze nur dafuer vorgesehene Netzspannungsanschluesse."
            },
            groundAndSupplyPolaritySwapped: {
              title: "Plus und GND verbunden",
              shortDescription: "Ein Netz enthaelt gleichzeitig Ground und DC-Versorgung.",
              description: "In diesem Netz sind GND- und Supply-Anschluesse verbunden. Das ist wahrscheinlich eine vertauschte Polaritaet oder ein Kurzschluss.",
              recommendation: "Trenne Plus- und GND-Verbindungen und pruefe die Polung."
            },
            supplyVoltageUnknown: {
              title: "Supply-Spannung unbekannt",
              shortDescription: "Ein Supply-Netz hat eine Quelle, deren Spannung nicht bestimmt werden kann.",
              description: "Die Versorgung aus {{source}} versorgt Eingange, aber der Spannungswert ist nicht aufloesbar.",
              recommendation: "Setze den Spannungswert der Quelle oder das abhaengige Feld."
            },
            signalOutputWithoutConsumer: {
              title: "{{signal}}-Ausgang ohne Verbraucher",
              shortDescription: "Ein Signalausgang ist verdrahtet, erreicht aber keinen passenden Eingang.",
              description: "{{source}} ist angeschlossen, aber es wurde kein passender {{signal}}-Eingang gefunden.",
              recommendation: "Fuehre das Signal zu einem passenden Eingang oder entferne die ungenutzte Verbindung."
            },
            dataDirectionWrong: {
              title: "Data-Richtung unplausibel",
              shortDescription: "Ein LED-Datennetz verbindet nur Ausgaenge oder nur Eingaenge.",
              description: "Diese Data-Anschluesse bilden keine plausible Quelle-Senke-Verbindung: {{handles}}.",
              recommendation: "Verbinde DATA_out mit DATA_in in der korrekten Richtung."
            },
            clockedLedClockMissing: {
              title: "Clock-Leitung fehlt oder passt nicht",
              shortDescription: "Ein Clock-LED-Streifen hat Data, aber keine passende Clock-Verbindung.",
              description: "{{component}} benoetigt zu DATA eine passende Clock-Leitung. Problem: {{reason}}",
              recommendation: "Verbinde Clock_in mit einem getrennten passenden digitalen Clock-Signal.",
              reasons: {
                unconnected: "Clock_in ist nicht verbunden.",
                ledChainMismatch: "Bei LED-zu-LED kommt Clock_in nicht vom passenden Clock-Ausgang desselben vorgelagerten Streifens.",
                sameAsData: "Clock und Data verwenden denselben Signalpfad.",
                supply: "Clock_in ist mit Supply verbunden.",
                groundOrBias: "Clock_in ist mit GND oder einem Bias-Netz verbunden.",
                noDigitalSource: "Clock_in erreicht keine digitale Ausgangsquelle.",
                ledDataOrBackupNet: "Der Clock-Pfad speist zugleich LED-Data_in oder Backup_in.",
                differentController: "Data und Clock stammen von unterschiedlichen Controllern.",
                noControllerOrigin: "Data stammt von einem Controller, aber Clock hat keinen sicheren Controller-Ursprung."
              }
            },
            digitalBackupPairMismatch: {
              title: "Backup-Datenleitung passt nicht",
              shortDescription: "Backup_in kommt nicht vom passenden Backup_out des vorgelagerten LED-Streifens.",
              description: "{{component}} wird ueber Data von {{source}} gespeist, aber Backup kommt nicht vom selben Streifen.",
              recommendation: "Verbinde Backup_in mit Backup_out desselben vorgelagerten Streifens."
            },
            digitalBackupInputTiedToData: {
              title: "Backup_in an Data angeschlossen",
              shortDescription: "Backup_in ist toleriert am Data-Netz, empfohlen ist aber GND.",
              description: "{{component}} ist kein nachfolgender Streifen. Backup_in liegt am Data-Netz statt an GND.",
              recommendation: "Verbinde Backup_in besser mit GND."
            },
            digitalBackupInputNotGrounded: {
              title: "Backup_in nicht auf GND",
              shortDescription: "Backup_in eines ersten LED-Streifens liegt nicht auf GND.",
              description: "{{component}} wird nicht von einem vorherigen LED-Streifen gespeist. Backup_in muss auf GND liegen.",
              recommendation: "Verbinde Backup_in mit GND."
            },
            fuseBypassed: {
              title: "Sicherung ueberbrueckt",
              shortDescription: "Ein Fuse-Eingang und -Ausgang sind extern direkt verbunden.",
              description: "Bei {{component}} sind beide Seiten der Sicherung extern im selben Netz. Die Schutzfunktion ist damit aufgehoben.",
              recommendation: "Entferne die externe Bruecke ueber die Sicherung."
            },
            usbPowerPairInvalid: {
              title: "USB-Power-Verbindung ist ungueltig",
              shortDescription: "USB-Power muss genau eine USB-Quelle direkt mit genau einem USB-Geraet verbinden.",
              description: "Dieses USB-Power-Netz ist nicht Point-to-Point: {{reason}}.",
              recommendation: "Verwende eine direkte USB-Wire von genau einem USB-Power-Ausgang zu genau einem USB-Geraet, ohne Verteiler oder zusaetzliche Anschluesse."
            },
            wireWithoutPhysicalParameters: {
              title: "Power-Wire ohne physikalische Daten",
              shortDescription: "Eine Power-, GND- oder USB-Leitung hat keine Laenge oder keinen Querschnitt.",
              description: "Diese Leitung liegt in einem Versorgungs-, GND- oder USB-Netz, aber Laenge oder Querschnitt fehlen.",
              recommendation: "Setze Laenge und Querschnitt fuer diese Leitung."
            },
            sourceWireCrossSectionTooSmall: {
              title: "Leitung an Quelle zu klein",
              shortDescription: "Eine direkt quellennahe Leitung ist fuer das Stromlimit der Quelle zu klein.",
              description: "Die Leitung ist direkt an eine Energiequelle angeschlossen. Die Leitung kann {{ampacity}} A tragen, erforderlich sind {{required}} A.",
              recommendation: "Waehlen Sie einen groesseren Querschnitt oder eine Energiequelle mit kleinerem Stromlimit."
            },
            sourceGroundWireCrossSectionTooSmall: {
              title: "GND-Leitung an Quelle zu klein",
              shortDescription: "Eine direkt quellennahe GND-Leitung ist fuer das Stromlimit der Quelle zu klein.",
              description: "Die GND-Leitung ist direkt an eine Energiequelle angeschlossen. Die Leitung kann {{ampacity}} A tragen, erforderlich sind {{required}} A.",
              recommendation: "Waehlen Sie einen groesseren Querschnitt oder eine Energiequelle mit kleinerem Stromlimit. Alternativ verlegen oder isolieren Sie die GND-Leitung so, dass ein Kurzschluss mit Versorgungsleitungen auch im Fehlerfall ausgeschlossen ist."
            },
            unfusedSupplyWireCrossSectionTooSmall: {
              title: "Ungesicherte Supply-Leitung zu klein",
              shortDescription: "Eine Leitung liegt in einem direkt quellenangebundenen Supply-Netz und ist zu klein.",
              description: "Diese Leitung liegt in einem Netz, das direkt an eine Energiequelle angeschlossen ist. Die Leitung kann {{ampacity}} A tragen, erforderlich sind {{required}} A.",
              recommendation: "Waehlen Sie einen groesseren Querschnitt, eine Energiequelle mit kleinerem Stromlimit oder setzen Sie eine passende Sicherung dazwischen."
            },
            fusedSupplyWireCrossSectionTooSmall: {
              title: "Supply-Leitung hinter Sicherung zu klein",
              shortDescription: "Der Sicherungsnennstrom passt nicht zum Leitungsquerschnitt.",
              description: "Diese Leitung liegt in einem Netz, das ueber eine Sicherung mit der Energiequelle verbunden ist. Der Sicherungsnennstrom ist fuer die Stromtragfaehigkeit von {{ampacity}} A zu hoch.",
              recommendation: "Erhoehen Sie den Querschnitt oder verringern Sie den Sicherungsnennwert, wenn der angeschlossene Verbraucher keinen so hohen Strom benoetigt."
            },
            ledSupplyInputNotAdequatelyProtected: {
              title: "LED-Versorgungseingang nicht ausreichend geschuetzt",
              shortDescription: "Ein digitaler LED-Supply-Eingang ist gegen moeglichen Quellenstrom nicht ausreichend begrenzt.",
              description: "{{input}} kann maximal {{limit}} A tragen, ist aber nicht durch Quelle oder Sicherung ausreichend begrenzt.",
              recommendation: "Setzen Sie zwischen Quelle und LED-Eingang eine passende Sicherung oder verwenden Sie eine Quelle mit kleinerem Stromlimit."
            },
            componentGroundWireCrossSectionSmallerThanSupply: {
              title: "Masseleitung kleiner als Versorgung",
              shortDescription: "Eine GND-Leitung an einer Komponente ist kleiner als eine angeschlossene Supply-Leitung.",
              description: "Die Masseleitung hat {{crosssection}} mm2, die Referenz-Versorgungsleitung {{required}} mm2.",
              recommendation: "Masseleitungen sollten in der Regel mindestens den Querschnitt der zugehoerigen Versorgungsleitungen haben. Pruefen Sie den Aufbau genau."
            },
            ledGroundWireCrossSectionSmallerThanSupply: {
              title: "LED-Masseleitung kleiner als Versorgung",
              shortDescription: "Eine GND-Leitung an einem LED-Anschlussbereich ist kleiner als die lokale oder naechstliegende Supply-Leitung.",
              description: "Die Masseleitung hat {{crosssection}} mm2, die Referenz-Versorgungsleitung {{required}} mm2.",
              recommendation: "Masseleitungen sollten in der Regel mindestens den Querschnitt der Versorgungsleitungen haben. Pruefen Sie den Aufbau genau."
            },
            connectorGroundWireCrossSectionSmallerThanBranch: {
              title: "Masse-Verteilerleitung kleiner als Abgang",
              shortDescription: "Eine GND-Leitung zwischen Verbindungselementen ist kleiner als ein nachgelagerter GND-Abgang.",
              description: "Diese Masseleitung hat {{crosssection}} mm2, ein nachgelagerter Abgang erfordert {{required}} mm2.",
              recommendation: "Da im Diagramm keine reale Verlegung erfasst ist, kann diese Meldung falsch-positiv sein. Pruefen Sie die Stelle manuell."
            },
            pinWireCrossSectionTooLarge: {
              title: "Leitung passt nicht an den Anschluss",
              shortDescription: "Der Leitungsquerschnitt ist fuer diesen Pin zu gross.",
              description: "An {{handle}} ist eine Leitung mit {{total}} mm2 angeschlossen. Erlaubt sind maximal {{limit}} mm2. Die angeschlossene Leitung hat einen zu hohen Querschnitt und kann nicht sicher angeschraubt oder angeloetet werden.",
              recommendation: "Verwende eine Leitung mit kleinerem Querschnitt oder einen geeigneten Verteiler bzw. Adapter. H\xE4ufig ist es auch m\xF6glich, als Zwischenst\xFCck eine kurze Leitung mit kleinerem Querschnitt einzusetzen."
            },
            pinTotalCrossSectionTooLarge: {
              title: "Leitungen passen zusammen nicht an den Anschluss",
              shortDescription: "Die Summe der Leitungsquerschnitte ist fuer diesen Pin zu gross.",
              description: "An {{handle}} sind Leitungen mit zusammen {{total}} mm2 angeschlossen. Erlaubt sind maximal {{limit}} mm2. Die angeschlossenen Leitungen haben in Summe einen zu hohen Querschnitt und koennen zusammen nicht sicher angeschraubt oder angeloetet werden.",
              recommendation: "Reduziere die Summe der Querschnitte an diesem Pin oder verwende einen geeigneten Verteiler."
            },
            pinWireCrossSectionDifficult: {
              title: "Leitung ist schwer anzuschliessen",
              shortDescription: "Der Leitungsquerschnitt ist fuer diesen Pin noch zulaessig, aber kritisch.",
              description: "An {{handle}} ist eine Leitung mit {{total}} mm2 angeschlossen. Ab {{limit}} mm2 kann das Anschliessen oder Anloeten an diesem Pin schwierig sein.",
              recommendation: "Pruefe, ob die Verbindung gut moeglich ist und ob der Querschnitt wirklich notwendig ist oder verkleinert werden kann. Wenn ein hoher Querschnitt verwendet wird, um den Spannungsabfall zu minimieren, kann oft direkt am Pin ein kurzes, duenneres Stueck als Uebergang angeloetet werden. Beachte dabei aber die Stromtragfaehigkeit und modelliere den Uebergang sauber."
            },
            pinTotalCrossSectionDifficult: {
              title: "Leitungen sind schwer zusammen anzuschliessen",
              shortDescription: "Die Summe der Leitungsquerschnitte ist fuer diesen Pin noch zulaessig, aber kritisch.",
              description: "An {{handle}} sind Leitungen mit zusammen {{total}} mm2 angeschlossen. Ab {{limit}} mm2 kann das gemeinsame Anschliessen oder Anloeten an diesem Pin schwierig sein.",
              recommendation: "Pruefe, ob die Verbindung gut moeglich ist und ob die Querschnitte wirklich notwendig sind oder verkleinert werden koennen. Wenn hohe Querschnitte verwendet werden, um den Spannungsabfall zu minimieren, kann oft direkt am Pin ein kurzes, duenneres Stueck als Uebergang angeloetet werden. Beachte dabei aber die Stromtragfaehigkeit und modelliere den Uebergang sauber."
            },
            duplicateParallelWire: {
              title: "Doppelte parallele Verbindung",
              shortDescription: "Mehrere Wires verbinden dieselben zwei Pins.",
              description: "{{count}} Wires verbinden dasselbe Pin-Paar.",
              recommendation: "Entferne versehentlich doppelt gezogene Wires."
            }
          }
        },
        "component-rules": {
          title: "Komponentenregeln",
          description: "Prueft grundlegende Anforderungen einzelner Komponenten.",
          issues: {
            requiredPinUnconnected: {
              title: "Pflicht-Pin nicht verbunden",
              shortDescription: "Eine Komponente hat einen Pin, der verbunden sein muss.",
              description: "{{component}} besitzt Pflicht-Pins ohne Verbindung: {{handles}}.",
              recommendation: "Verbinde alle Pins dieser Komponente, die als Pflichtverbindung markiert sind."
            },
            groundMissing: {
              title: "Komponente ohne Ground",
              shortDescription: "Eine Komponente mit GND-Pin ist nicht mit Ground verbunden.",
              description: "{{component}} besitzt GND-Pins, aber keiner dieser Pins ist mit einem GND-Netz verbunden.",
              recommendation: "Verbinde mindestens einen GND-Pin dieser Komponente mit dem gemeinsamen Ground-Netz."
            },
            powerMissing: {
              title: "Komponente ohne Versorgung",
              shortDescription: "Eine Komponente mit Versorgungseingang ist nicht versorgt.",
              description: "{{component}} besitzt Supply- oder USB-Eingaenge, aber kein Supply-Eingang ist mit einem Supply-Netz verbunden, das einen suppl_out-Pin einer anderen Komponente enthaelt, und kein USB-Anschluss ist mit einem USB-Netz verbunden.",
              recommendation: "Verbinde einen Supply-Eingang mit einer passenden externen Spannungsquelle oder verbinde den USB-Anschluss mit einer USB-Versorgung."
            },
            mainsInputMissing: {
              title: "{{label}}-Eingang nicht verbunden",
              shortDescription: "Eine Komponente mit {{label}}-Eingang ist nicht mit dem passenden Netz verbunden.",
              description: "{{component}} besitzt {{label}}-Eingaenge, aber mindestens einer davon ist nicht mit einem passenden {{label}}-Netz verbunden.",
              recommendation: "Verbinde jeden {{label}}-Eingang dieser Komponente mit dem passenden {{label}}-Netz."
            },
            unusedRequiredFunctionalGroup: {
              title: "Genutzte Funktionsgruppe unvollstaendig",
              shortDescription: "Eine LED-Eingangsgruppe ist teilweise angeschlossen.",
              description: "{{component}} hat einen genutzten Data-Eingang, aber Versorgung oder GND der Gruppe fehlen.",
              recommendation: "Verbinde Data, Versorgung und GND der LED-Eingangsgruppe vollstaendig."
            },
            controlledOutputWithoutControlInput: {
              title: "Geschalteter Ausgang ohne Steuersignal",
              shortDescription: "Ein genutzter steuerbarer Ausgang hat keinen digitalen Steuereingang.",
              description: "{{component}} nutzt {{output}}, aber der zugehoerige Steuereingang {{control}} ist nicht mit einem digitalen Netz verbunden.",
              recommendation: "Verbinde den Steuereingang mit einem passenden digitalen Ausgang oder trenne den geschalteten Ausgang, wenn er nicht verwendet wird."
            },
            analogLedColorChannelUnconnected: {
              title: "Farbkanal nicht angeschlossen",
              shortDescription: "Eine Farbe eines analogen LED-Streifens ist nicht steuerbar.",
              description: "{{component}} hat keinen angeschlossenen {{color}}-Kanal. Betroffene Pins: {{handles}}.",
              recommendation: "Verbinde mindestens einen {{color}}-Anschluss des Streifens mit einem passenden PWM-Ausgang, wenn diese Farbe steuerbar sein soll."
            },
            analogLedColorChannelMultiplePwmSignals: {
              title: "Farbkanal an mehreren PWM-Signalen",
              shortDescription: "Eine Farbe eines analogen LED-Streifens ist an unterschiedliche PWM-Ausgaenge angeschlossen.",
              description: "{{component}} hat den {{color}}-Kanal an mehrere PWM-Signale angeschlossen: {{signals}}. Betroffene Pins: {{handles}}.",
              recommendation: "Verbinde alle Anschluesse desselben Farbkanals mit demselben PWM-Signal. Fuer mehr Leistung teile den analogen Streifen in separate Streifen bzw. getrennte Segmente auf."
            },
            componentHasOnlyOneTerminalConnected: {
              title: "Nur ein Anschluss verbunden",
              shortDescription: "Eine Zweipol-Komponente hat nur einen angeschlossenen Pin.",
              description: "{{component}} ist nur an {{handle}} verbunden.",
              recommendation: "Verbinde beide Anschluesse oder entferne die ungenutzte Komponente."
            },
            capacitorPolarityMismatch: {
              title: "Kondensator-Polung falsch",
              shortDescription: "Ein gepolter Kondensator ist wahrscheinlich verpolt.",
              description: "{{component}} hat Plus an GND oder Minus an Supply.",
              recommendation: "Verbinde Plus mit der positiven Versorgung und Minus mit GND."
            },
            mainsConnectorIncomplete: {
              title: "Netzanschluss unvollstaendig",
              shortDescription: "Eine Netzspannungs-Komponente hat nur L oder nur N angeschlossen.",
              description: "{{component}} hat einen unvollstaendigen L/N-Anschluss.",
              recommendation: "Verbinde L und N korrekt oder trenne den Netzanschluss komplett."
            },
            protectiveEarthMissingForMetalOrMainsDevice: {
              title: "Schutzleiter fehlt",
              shortDescription: "Eine Netzspannungs-Komponente mit PE-Anschluss ist ohne Schutzleiter.",
              description: "{{component}} nutzt Netzspannung, aber PE ist nicht korrekt verbunden.",
              recommendation: "Verbinde PE mit dem Schutzleiter-Netz."
            },
            supplyInputOnlyInternallyPowered: {
              title: "Supply nur intern weitergereicht",
              shortDescription: "Eine Komponente scheint nur ueber interne Supply-Pins verbunden zu sein.",
              description: "{{component}} hat Supply-Eingaenge, aber keine externe Spannungsquelle ist erreichbar.",
              recommendation: "Verbinde die Versorgung mit einer externen Quelle."
            },
            fuseCurrentMissingOrUnderspecified: {
              title: "Sicherungswert fehlt",
              shortDescription: "Eine Sicherung hat keinen erkennbaren Nennstrom.",
              description: "{{component}} enthaelt eine Sicherung ohne auswertbaren Nennstrom.",
              recommendation: "Setze oder pruefe den Sicherungswert."
            },
            isolatedComponent: {
              title: "Komponente isoliert",
              shortDescription: "Eine technische Komponente hat keine angeschlossenen Wires.",
              description: "{{component}} ist im Diagramm nicht verdrahtet.",
              recommendation: "Verdrahte die Komponente oder entferne sie, falls sie nicht benoetigt wird."
            },
            componentDefinitionIncompleteForChecks: {
              title: "Komponentendefinition unvollstaendig",
              shortDescription: "Ein Pin hat fuer Checks unvollstaendige Metadaten.",
              description: "{{handle}} an {{component}} hat fehlende oder unvollstaendige Check-Metadaten.",
              recommendation: "Ergaenze functions, Spannungsgrenzen oder Ausgangsspannungen in der Komponentendefinition."
            },
            ambiguousMultiFunctionHandle: {
              title: "Mehrdeutiger multifunktionaler Pin",
              shortDescription: "Ein multifunktionaler Pin kann nicht eindeutig zugeordnet werden.",
              description: "{{handle}} hat diese Funktionen: {{functions}}.",
              recommendation: "Pruefe die Verbindung oder waehle eine eindeutigere Pin-Funktion."
            },
            customComponentUsed: {
              title: "Benutzerdefinierte Komponente verwendet",
              shortDescription: "Das Diagramm verwendet mindestens eine benutzerdefinierte Komponente.",
              description: "Im Diagramm wird die benutzerdefinierte Komponente {{component}} verwendet. Das kann die Ergebnisse der Pruefung verfaelschen, wenn die Komponente nicht korrekt oder nicht ausreichend vollstaendig definiert ist.",
              recommendation: "Verwenden Sie moeglichst eingebaute Komponenten."
            },
            sn74Ahct125nUsedChannelInputMissing: {
              title: "SN74AHCT125N-Kanal-Eingang wird nicht angesteuert",
              shortDescription: "Ein verwendeter Buffer-Ausgang hat einen Eingang ohne digitale Ausgangsquelle oder einen /OE-Pin, der weder digital angesteuert noch auf GND gezogen ist.",
              description: "{{component}} Kanal {{channel}} treibt ueber {{output}} einen digitalen Eingang, aber diese zugehoerigen Pins sind nicht korrekt angebunden: {{handles}}. A muss in einem Netz mit dig_out liegen; /OE darf in einem Netz mit dig_out oder GND liegen.",
              recommendation: "Verbinde den zugehoerigen A-Pin mit einem passenden digitalen Ausgang und den /OE-Pin mit einem digitalen Ausgang oder GND, oder trenne den unbenutzten Y-Ausgang vom digitalen Eingang."
            },
            sn74Ahct125nDirectLedOutputMissingSeriesResistor: {
              title: "SN74AHCT125N-Ausgang direkt an LED-Eingang",
              shortDescription: "Ein SN74AHCT125N-Ausgang ist direkt mit einem LED-Data- oder Clock-Eingang verbunden.",
              description: "{{output}} ist direkt mit {{input}} an {{led}} verbunden. In diesem Signalpfad sollte typischerweise ein Serienwiderstand von ca. 68 Ohm liegen.",
              recommendation: "Setze einen Widerstand von ca. 68 Ohm zwischen SN74AHCT125N-Ausgang und LED-Data-/Clock-Eingang."
            },
            digitalLedSignalGroupGroundMissing: {
              title: "Digitale LED-Eingangsgruppe ohne GND",
              shortDescription: "Ein Data- oder Clock-Eingang ist angeschlossen, aber GND derselben LED-Eingangsgruppe fehlt.",
              description: "{{component}} hat angeschlossene digitale Signaleingaenge in Gruppe {{group}} ({{signals}}), aber keine GND-Verbindung in derselben Gruppe.",
              recommendation: "Verbinde den GND-Pin derselben LED-Streifen-Gruppe (_start, _end oder _middle_N) mit dem gemeinsamen Ground-Netz."
            }
          }
        }
      }
    },
    simulation: {
      title: "Stromfluss simulieren",
      betaNoticeTitle: "Beta-Version",
      betaNoticeDescription: "Die Simulation ist noch in Entwicklung. Ergebnisse koennen helfen, die Verdrahtung einzuschaetzen, ersetzen aber keine Messung am echten Aufbau.",
      infoButton: "Was wird simuliert?",
      infoModalTitle: "Was die Simulation berechnet",
      infoModalIntro: "Die Simulation schaetzt ab, wie sich Spannung und Strom in deinem aktuellen Diagramm verteilen.",
      infoModalItems: {
        power: "Sie nutzt Netzteile, DC/DC-Wandler und Verbraucher aus dem Diagramm.",
        wires: "Sie beruecksichtigt Laenge und Querschnitt von Leitungen, damit Spannungsabfaelle sichtbar werden.",
        leds: "Bei LED-Streifen werden Helligkeit, Farbmodus und Spannungsverlauf entlang des Streifens ausgewertet.",
        protection: "Sie meldet auffaellige Stellen wie zu hohe Stroeme, zu niedrige Spannung oder ueberlastete Sicherungen.",
        limits: "Sie simuliert eine Gleichstrom-Momentaufnahme, keine Datenprotokolle, Signalformen, Einschaltspitzen oder Waermeentwicklung."
      },
      infoModalCaution: {
        label: "Achtung!",
        text: "Hier werden typische Komponenten simuliert. Insbesondere bei Netzteilen und LED-Streifen gibt es eine Vielzahl an Varianten, die sich in ihrem Verhalten deutlich unterscheiden. Ein realer Aufbau hat also immer mehr oder weniger andere Werte als die hier simulierten. Diese Simulation gibt dir aber einen guten Anhaltspunkt fuer deine Auslegung."
      },
      infoModalModelDetails: {
        title: "Wie die Modelle vereinfacht werden",
        leds: {
          title: "LED-Streifen:",
          description: "Digitale LED-Streifen werden in kleine Abschnitte zerlegt. Fuer jeden Abschnitt schaetzt die Simulation den Strom aus Helligkeit, Farbmodus und der lokalen Spannung. Die Kupferbahnen im Streifen werden als Widerstaende modelliert, dadurch faellt die Spannung entlang des Streifens ab."
        },
        powerSources: {
          title: "Spannungsquellen:",
          description: "Netzteile werden als geregelte Gleichspannungsquellen mit Strombegrenzung betrachtet. Bis zum Grenzstrom halten sie ihre Ausgangsspannung naeherungsweise konstant. Bei Ueberlast wird eine Spannungsabsenkung modelliert, statt ein reales Schutzverhalten jedes Netzteils exakt nachzubilden."
        },
        dcdc: {
          title: "DC/DC-Wandler:",
          description: "DC/DC-Wandler werden als Bauteile betrachtet, die aus einer Eingangsspannung eine geregelte Ausgangsspannung erzeugen. Dabei werden Ausgangsstromgrenzen und begrenzte Eingangsleistung beruecksichtigt. Wirkungsgrad, Temperaturverhalten und schnelles Regelverhalten sind vereinfacht."
        },
        wires: {
          title: "Leitungen:",
          description: "Leitungen werden als ohmsche Widerstaende berechnet. Je laenger die Leitung und je kleiner der Querschnitt, desto groesser ist der Widerstand. Aus Strom und Widerstand entsteht ein Spannungsabfall, der im Diagramm sichtbar gemacht wird."
        }
      },
      infoModalNote: "Nutze die Simulation als Plausibilitaetscheck fuer dein Design. Sicherheitskritische Aufbauten und fertige Installationen solltest du trotzdem messen und fachgerecht pruefen.",
      inDevelopmentTitle: "Simulationen sind noch in Entwicklung",
      comingSoon: "Simulation der Stromverteilung wird sp\xE4ter implementiert. Stay tuned!",
      settings: "Einstellungen",
      brightness: "Helligkeit: {{value}}%",
      buttonRun: "Simulieren",
      buttonDelete: "Ergebnisse l\xF6schen",
      displayMode: {
        label: "Ergebnisanzeige",
        default: "Standard",
        extended: "Erweitert",
        defaultDescription: "Zeigt relevante Str\xF6me, Versorgungsausg\xE4nge, USB-Versorgung und LED-Spannungen.",
        extendedDescription: "Zeigt alle verf\xFCgbaren Simulationslabels."
      },
      notRun: "Noch keine Simulation ausgef\xFChrt.",
      running: "Simulation wird ausgef\xFChrt...",
      invalidated: "Simulationsergebnisse wurden entfernt, weil sich das Diagramm ge\xE4ndert hat.",
      blockedTitle: "Simulation nicht gestartet",
      blockedDescription: "Fuehre zuerst eine aktuelle Diagrammpruefung ohne Fehler aus.",
      diagramCheckDebugBypass: "Debug-Modus: Simulation startet ohne Diagramm-Check-Gating.",
      diagramCheckSettingsBypass: "Erweiterte Einstellung aktiv: Simulation startet auch bei Fehlern aus der Diagrammpruefung.",
      diagramCheckGate: {
        "not-checked": {
          title: "Diagrammpruefung erforderlich",
          description: "Fuehre die Diagrammpruefung aus, bevor du die Simulation startest."
        },
        stale: {
          title: "Diagrammpruefung ist veraltet",
          description: "Das Diagramm wurde nach der letzten Pruefung geaendert. Fuehre die Diagrammpruefung erneut aus."
        },
        "has-errors": {
          title: "Diagrammpruefung hat {{count}} Fehler",
          description: "Behebe die Fehler aus der Diagrammpruefung, bevor du die Simulation startest. Warnungen blockieren die Simulation nicht."
        }
      },
      modelReadyTitle: "Simulationsmodell erstellt",
      modelReadyDescription: "{{components}} simulierte Komponente(n), {{wires}} simulierte Wire(s).",
      failedTitle: "Simulation fehlgeschlagen",
      failedDescription: "Das Simulationsmodell konnte nicht erstellt werden. Bitte pr\xFCfe die Meldungen unten.",
      workerFailedTitle: "Simulations-Worker fehlgeschlagen",
      noIssues: "Keine Simulationsmeldungen.",
      issueCount: "{{count}} Simulationsmeldung(en)",
      affectedElements: "Betroffene Elemente",
      targetPin: "{{component}} - {{pin}}",
      targetWire: "Wire: {{source}} -> {{target}}",
      targetComponent: "{{component}}",
      ledVoltagePlot: {
        title: "LED-Streifen-Spannungsplot",
        openButton: "LED-Spannungsplot anzeigen",
        closeButton: "Schliessen",
        modalTitle: "LED-Spannung ueber Laenge: {{component}}",
        xAxis: "Laenge entlang des Streifens (m)",
        yAxis: "VLED (V)",
        ledCounts: "Logische LEDs: {{logical}}; physikalische LEDs: {{physical}}",
        minVoltage: "Minimum {{voltage}} V bei {{distance}} m",
        pointTooltip: "{{distance}} m: {{voltage}} V, Abschnitt {{section}}, LED {{index}}"
      },
      issues: {
        dcdcInputPowerAmbiguous: {
          title: "DCDC-Eingangsleistungslimit ist mehrdeutig",
          description: "Von diesem DCDC-Eingang sind mehrere Eingangsspannungsquellen passiv erreichbar. Das dynamische Eingangsleistungslimit wurde nicht berechnet, weil Stromteilung zwischen Quellen nicht modelliert ist."
        },
        dcdcInputPowerLimited: {
          title: "DCDC-Eingangsleistung begrenzt",
          description: "Der DCDC-Ausgangsstrom {{current}} A ueberschreitet das dynamische Eingangsleistungslimit {{limit}} A. Die Ausgangsspannung wurde durch das DCDC-Eingangsleistungsmodell reduziert."
        },
        currentLimit: {
          title: "Stromlimit ueberschritten",
          description: "Der Quellenstrom {{current}} A ueberschreitet das Limit {{limit}} A. Die Ausgangsspannung wurde durch das Ueberlastmodell der Quelle reduziert."
        },
        currentLimitReduced: {
          description: "Die Quellenlast hat das Limit {{limit}} A vor der Spannungsreduktion ueberschritten. Der finale Strom nach der Spannungsreduktion ist {{current}} A."
        },
        currentLimitExtreme: {
          title: "Stromlimit zu stark ueberschritten",
          description: "Der Quellenstrom {{current}} A liegt ueber 150% des Limits {{limit}} A. Die Simulation wurde gestoppt."
        },
        fuseCurrent: {
          title: "Sicherungsstrom ueberschritten",
          description: "Der Sicherungsstrom {{current}} A ueberschreitet den Nennstrom {{limit}} A."
        },
        analogLedPwmInfo: {
          title: "Analoge LEDs bei voller Helligkeit simuliert",
          description: "Analoge LED-Streifen werden immer bei 100% Helligkeit (ON-Zustand) simuliert. Angezeigte Spannungen und Stroeme sind Spitzenwerte. Bei Helligkeit {{brightness}}% betraegt der PWM-Duty-Cycle {{dutyCycle}}%. Fuer Mittelwerte: I_avg = I_on \xD7 {{factor}}."
        },
        pinVoltageLow: {
          title: "Versorgungsspannung zu niedrig",
          description: "Die Versorgungsspannung ist {{voltage}} V und liegt unter dem Minimum {{limit}} V."
        },
        pinVoltageHigh: {
          title: "Versorgungsspannung zu hoch",
          description: "Die Versorgungsspannung ist {{voltage}} V und liegt ueber dem Maximum {{limit}} V."
        },
        pinCurrentLimit: {
          title: "Pin-Stromgrenze ueberschritten",
          description: "Der Pin-Strom {{current}} A ueberschreitet den Maximalwert {{limit}} A."
        },
        wireAmpacityExceeded: {
          title: "Leitungsstrom ueberschreitet Stromtragfaehigkeit",
          description: "Der simulierte Strom {{current}} A ueberschreitet die Stromtragfaehigkeit {{limit}} A fuer {{crosssection}} {{conductor}}. Fuer handelsuebliche Leitungstypen ist dieser Querschnitt zu gering. Verwende eine besonders temperatur- bzw. stromstabile Leitung oder vergroessere den Querschnitt."
        },
        wireAmpacityFullLoadRequired: {
          title: "Volllast-Simulation fuer Leitungsstrom erforderlich",
          description: "Die Strombelastbarkeit der Leitungen kann nur nach einer Volllast-Simulation zuverlaessig bewertet werden.",
          descriptionRgb: "Die Strombelastbarkeit der Leitungen kann bei RGB-Streifen nur nach einer Simulation mit 100% Helligkeit und RGB-Weiss zuverlaessig bewertet werden. Separates + RGB-Weiss ist fuer reine RGB-Streifen gleichwertig und wird ebenfalls akzeptiert.",
          descriptionRgbw: "Die Strombelastbarkeit der Leitungen kann nur nach einer Volllast-Simulation mit 100% Helligkeit und Separates + RGB-Weiss zuverlaessig bewertet werden, weil im Diagramm RGBW-Streifen vorhanden sind."
        },
        ledStripSupplyVoltageLow: {
          title: "Versorgungsspannung am LED-Streifen zu niedrig",
          description: "VLED an einem angeschlossenen Versorgungspunkt des LED-Streifens ist {{voltage}} V und liegt unter dem Minimum {{limit}} V. Erhoehe die Netzteilspannung oder die verfuegbare Leistung, falls das Netzteil im Stromlimit arbeitet."
        },
        ledStripVoltageDropHigh: {
          title: "Spannungsabfall ueber den LED-Streifen zu hoch",
          description: "Die angeschlossenen Versorgungspunkte sind im erlaubten Bereich, aber die niedrigste VLED ueber die Laenge des Streifens ist {{voltage}} V und liegt unter dem kritischen Kennlinienwert {{limit}} V. Dadurch kann die Farbwiedergabe deutlich verfaelscht werden. Fuege weitere Einspeisungen entlang des LED-Streifens hinzu."
        },
        ledStripVoltageDropWarning: {
          title: "Spannungsabfall ueber den LED-Streifen zu hoch",
          description: "Die angeschlossenen Versorgungspunkte sind im erlaubten Bereich, aber die niedrigste VLED ueber die Laenge des Streifens ist {{voltage}} V und liegt unter dem Warnwert {{limit}} V. Dadurch kann die Farbwiedergabe etwas verfaelscht werden. Fuege weitere Einspeisungen entlang des LED-Streifens hinzu."
        },
        ledStripVoltageLow: {
          title: "LED-Streifen-Spannung zu niedrig",
          description: "Die niedrigste LED-Streifen-Spannung ist {{voltage}} V und liegt unter dem Minimum {{limit}} V."
        },
        ledStripVoltageHigh: {
          title: "LED-Streifen-Spannung zu hoch",
          description: "Die hoechste LED-Streifen-Spannung ist {{voltage}} V und liegt ueber dem Maximum {{limit}} V."
        },
        unpoweredSubnet: {
          title: "Nicht versorgtes Teilnetz ignoriert",
          description: "Ein gueltiges Simulationsteilnetz ist von keiner Spannungsquelle erreichbar und wurde ignoriert."
        },
        missingSimdata: {
          title: "Komponente hat kein Simulationsmodell",
          description: "Diese Komponente ist an ein simuliertes Versorgungs-, GND- oder PWM-Netz angeschlossen, definiert aber keine Simulationsdaten."
        },
        solverFailed: {
          title: "Simulationssolver fehlgeschlagen",
          description: "Der Solver hat den Status {{status}} zurueckgegeben."
        },
        solverNotConverged: {
          title: "Simulationssolver konvergiert nicht",
          description: "Spannungsabhaengige LED-Stroeme sind innerhalb des Iterationslimits nicht konvergiert."
        },
        customComponentUsed: {
          title: "Benutzerdefinierte Komponente verwendet",
          description: "Das Diagramm verwendet mindestens eine benutzerdefinierte Komponente. Das kann die Ergebnisse der Simulation verfaelschen, wenn die Komponente nicht korrekt oder nicht ausreichend vollstaendig definiert ist.",
          recommendation: "Verwenden Sie moeglichst eingebaute Komponenten."
        }
      },
      severity: {
        error: "Fehler",
        warning: "Warnung",
        info: "Hinweis"
      },
      colorModes: {
        rgbWhite: "RGB-Weiss",
        separateWhite: "Separates Weiss",
        separateAndRgbWhite: "Separates + RGB-Weiss",
        red: "Rot",
        green: "Gruen",
        blue: "Blau"
      }
    },
    tools: {
      title: "Tools",
      wireInstallationButton: "Leitungsverlegung",
      wireInstallationDescription: "Einstellungen fuer die Leitungsquerschnitt-Pruefung.",
      wireInstallationTitle: "Leitungsverlegung",
      wireInstallationTypeLabel: "Verlegung",
      ambientTemperatureLabel: "Umgebungstemperatur",
      wireInstallationTypes: {
        surface: "Auf Oberflaeche",
        conduit: "In Elektrorohr",
        insulatedWall: "In waermegedaemmter Wand"
      },
      rerouteAllButton: "Alle Wires neu routen",
      rerouteAllTooltip: "Alle Wires sequenziell mit Pathfinder neu routen",
      rerouteAllDisabledPF: "Nur im Auto/PF-Verbindungsmodus verf\xFCgbar",
      rerouteAllDisabledEmpty: "Keine Wires im Diagramm",
      rerouteAllDescription: "Routet kurze Komponentenpaare zuerst und beh\xE4lt Wire-IDs, Verbindungen und Eigenschaften bei.",
      rerouteAllSuccess: "Alle Wires wurden neu geroutet.",
      selectedComponent: "Ausgewaehlte Komponente",
      editLocalComponent: "Komponente bearbeiten",
      copyAsLocalComponent: "Als lokale Komponente kopieren",
      copiedAsLocal: "Als lokale Komponente kopiert.",
      copyAsLocalFailed: "Kopieren fehlgeschlagen."
    },
    advancedSettings: {
      title: "Erweiterte Einstellungen",
      simulationSettingsButton: "Simulationseinstellungen",
      simulationSettingsDescription: "Optionen fuer den Start der elektrischen Simulation.",
      simulationSettingsTitle: "Simulationseinstellungen",
      allowSimulationWithDiagramCheckErrorsLabel: "Simulation auch bei Fehlern aus Diagrammpruefungen starten",
      allowSimulationWithDiagramCheckErrorsDescription: "Nur verwenden, wenn du ein Diagramm bewusst trotz vorhandener Pruefungsfehler untersuchen moechtest. Warnungen blockieren die Simulation nie.",
      autosaveEnabledLabel: "Diagramm automatisch lokal speichern",
      autosaveEnabledDescription: "Speichert eine Wiederherstellungskopie in diesem Browser. Beim Deaktivieren wird der aktuelle Autosave geloescht."
    },
    export: {
      title: "Speichern / Export / Beispiele",
      buttonSave: "Modell speichern",
      buttonSaveAs: "Modell speichern unter...",
      buttonExportPNG: "Modell nach PNG Datei exportieren",
      buttonExportJPEG: "Modell nach JPEG Datei exportieren",
      buttonExportSVG: "Modell nach SVG Datei exportieren",
      buttonOpen: "Modell \xF6ffnen...",
      buttonShare: "Einen \xF6ffentlichen Link zum Modell generieren",
      currentFile: "Aktuelle Datei: {{name}}",
      saveAsModalTitle: "Modell speichern unter",
      saveAsModalOk: "Speichern",
      dividerExport: "Exportieren",
      dividerSaveOpen: "Speichern / \xD6ffnen",
      dividerShare: "Teilen",
      dividerExamples: "Beispiele laden",
      share: {
        modalTitle: "Modell teilen - Link generieren",
        modalLinkText: "Link:",
        modalLinkBeingGenerated: "... wird generiert ... bitte warten",
        modalButtonOK: "OK",
        modalButtonClose: "Schlie\xDFen",
        modalButtonCancel: "Abbrechen",
        modalAttentionText: 'Beim Klicken auf "OK" wird Ihr Model mit allen eingegebenen Daten an einen \xF6ffentlichen Server (https://github.com) \xFCbertragen und dort gespeichert. F\xFCr diesen Zweck werden au\xDFerdem Ihre Model Daten sowie Ihre IP Adresse an https://wled-api.myhome-control.de/ \xFCbertagen. Sie erhalten danach ein Link angezeigt und k\xF6nnen mit diesem Link das Modell mit anderen teilen.',
        modalLinkError: "Fehler! Bitte versuchen Sie es ggf. erneut.",
        tooltipCopyLink: "Link in die Zwischenablage kopieren",
        messageLinkCopied: "Link in die Zwischenablage kopiert!"
      },
      selectExample: "Beispiel w\xE4hlen ..."
    }
  },
  footRow: {
    legalNotice: {
      title: "Impressum",
      responsible: "Verantwortlicher: Wladislaw Waag",
      address: "Adresse: Wasserburger Landstr. 29, 81825 M\xFCnchen, Deutschland",
      contact: "Kontakt: +49 (0) 176 47 11 5206, info@myhome-control.de",
      disputeText: "",
      disputeSettlmentText: "Verbraucherstreitbeilegung/Universalschlichtungsstelle: Wir sind nicht bereit oder verpflichtet, an Streitbeilegungsverfahren vor einer Verbraucherschlichtungsstelle teilzunehmen."
    },
    dataPrivacy: {
      title: "Datenschutzerkl\xE4rung",
      text1: "Diese Seite wird im Rahmen von 'Github Pages' gehostet und betrieben. Es ist m\xF6glich und wahrscheinlich, dass Github Ihre personenbezogenen Daten sammelt und verarbeitet. Das betrifft dann auch die Besucher dieser Webseite. Wir haben aber keinerlei Einfluss darauf. Bitte lesen Sie dazu die Datenschutzerkl\xE4rung von Github:",
      text2: "Au\xDFerdem sobald Sie die Funktion 'Teilen' nutzen, werden Ihre IP Adresse, Ihr Modell sowie alle von Ihnen eingegebenen Daten an https://myhome-control.de und an https://github.com/wled-development/wled-wiring-store weitergeleitet. Das ist f\xFCr die Ausf\xFChrung der Funktion zwingend notwendig. Die Datenschutzerkl\xE4rung f\xFCr https://myhome-control.de finden Sie unter",
      text4: "Beim \xD6ffnen des Wiring Designers wird einmalig https://wled-api.myhome-control.de/counter-api/counter.php aufgerufen, um die Nutzung der Anwendung zu z\xE4hlen. Dabei werden keine Cookies oder lokalen Kennungen gesetzt. Fehler, Nichterreichbarkeit und R\xFCckgabewerte dieses Dienstes werden ignoriert.",
      text3: "Unsere Webseite enth\xE4lt Links zu externen Webseiten Dritter, auf deren Inhalte wir keinen Einfluss haben. F\xFCr diese fremden Inhalte k\xF6nnen wir keine Gew\xE4hr und keine Haftung \xFCbernehmen. F\xFCr die Inhalte der verlinkten Seiten ist immer der jeweilige Anbieter oder Betreiber der Seiten verantwortlich. Die verlinkten Seiten wurden zum Zeitpunkt der Verlinkung auf m\xF6gliche Rechtsverst\xF6\xDFe \xFCberpr\xFCft. Rechtswidrige Inhalte waren dabei nicht erkennbar. Sollten uns Rechtsverletzungen bekannt werden, werden wir die entsprechende Verlinkung umgehend entfernen."
    },
    links: {
      title: "N\xFCtzliche Links",
      link1Text: "Offizielle WLED Dokumentation:",
      link2Text: "WLED FAQ:",
      link3Text: "WLED Rechner:",
      link4Text: "Erweiterter WLED Online Installer:",
      link5Text: "WELD online kompilieren:",
      link6Text: "WLED Controller kaufen (Deutschland):",
      link7Text: "WLED Controller kaufen (Weltweit):"
    },
    contribute: {
      title: "Mitentwickeln/GitHub",
      text: "Beitr\xE4ge sind Willkommen! Wenn Sie beitragen m\xF6chten, folgen Sie bitte dem GitHub link:"
    }
  },
  examples: {
    example1: "ESP32 uC + Level Shifter + DC/DC + 24V LED strip",
    example2: "ABC! WLED Controller + 24V LED Strip",
    example3: "ABC! WLED Controller + long 24V LED Strip + LineIn + Ethernet",
    example4: "ABC! WLED Controller + Long Range Extension",
    example5: "ABC! WLED Controller + Anal. 24V LED Strip + PWM Board"
  },
  compData: {
    Router: {
      name: "WAN/LAN Router",
      description: "Ein generischer WLAN/LAN Router.",
      descriptionShort: "generisch"
    },
    Button: {
      name: "Taster",
      description: "Ein generischer Taster. Beim Dr\xFCcken und Halten wird der Kontakt geschlossen. Der Kontakt \xF6ffnet sich, sobald der Taster losgelassen wird. Nicht zu verwechseln mit einem Schalter.",
      descriptionShort: "generisch"
    },
    DC_JACK_FEMALE: {
      name: "DC Verbinder",
      description: "Wird verwendet um ein Netzteil mit einem DC Verbinder in eine + und eine - Leitung aufzuteilen.",
      descriptionShort: "F\xFCr bis zu 3A"
    },
    Elko: {
      name: "Elektrolytkondensator",
      description: "Ein Elektrolytkondensator mit w\xE4hlbarer Kapazit\xE4t. Auf die Polarit\xE4t achten! Wird oft eingesetzt, um die Versorgungsspannung von LEDs oder anderen Komponenten zu stabilisieren.",
      descriptionShort: "w\xE4hlbare Kapazit\xE4t"
    },
    ESP32_30P: {
      name: "ESP32 uC 30 Pins",
      description: "ESP32 Controller, Version mit 30 Pins. Bekannt auch als NodeMCU.",
      descriptionShort: "Controller"
    },
    ESP32_38P: {
      name: "ESP32 uC 38 Pins",
      description: "ESP32 Controller, Version mit 38 Pins. Bekannt auch als NodeMCU.",
      descriptionShort: "Controller"
    },
    ESP32C3D1mini: {
      name: "ESP32-C3 D1 mini",
      description: "ESP32-C3 Controller, Version in D1 mini Format. WLED kann auf diesem Controller-Typ mit Einschr\xE4nkungen laufen.",
      descriptionShort: "Controller"
    },
    ESP32C3_supermini: {
      name: "ESP32-C3 supermini",
      description: "ESP32-C3 Controller, supermini. WLED kann auf diesem Controller-Typ mit Einschr\xE4nkungen laufen.",
      descriptionShort: "Controller"
    },
    ESP32D1mini: {
      name: "ESP32 D1 mini",
      description: "ESP32 Controller, Version in D1 mini Format.",
      descriptionShort: "Controller"
    },
    ESP32S3D1mini: {
      name: "ESP32-S3 D1 mini",
      description: "ESP32-S3 Controller, Version in D1 mini Format. WLED kann auf diesem Controller-Typ mit Einschr\xE4nkungen laufen.",
      descriptionShort: "Controller"
    },
    ESP8266D1mini: {
      name: "ESP8266 D1 mini",
      description: "ESP8266 Controller, Version in D1 mini Format. F\xFCr neue WLED-Projekte nicht mehr empfohlen (zu schwach).",
      descriptionShort: "Controller"
    },
    InfoNode: {
      name: "Text",
      description: "Ein Textelement um z.B. Beschriftungen dem Diagramm hinzuf\xFCgen.",
      descriptionShort: "f\xFCr Beschriftungen etc."
    },
    INMP441: {
      name: "INMP441 Mikrofon",
      description: "INMP441 Mikrofon. Es ist ein digitales Mikrofon, welches von WLED f\xFCr Sound Reactive unterst\xFCtzt wird und eine sehr gute Qualit\xE4t liefert.",
      descriptionShort: "digitales"
    },
    IR_KY022: {
      name: "KY022 IR Empf\xE4nger",
      description: "KY-022 Infrarot Empf\xE4nger, welcher von WLED unterst\xFCtzt wird und erlaubt WLED mit einer IR-Fernbedienung zu steuern.",
      descriptionShort: "Infrarot"
    },
    IR_TSOP38238: {
      name: "TSOP38238 IR Empf\xE4nger",
      description: "TSOP38238 Infrarot Empf\xE4nger, welcher von WLED unterst\xFCtzt wird und erlaubt WLED mit einer IR-Fernbedienung zu steuern.",
      descriptionShort: "Infrarot"
    },
    Kerko: {
      name: "Keramikkondensator",
      description: "Keramikkondensator mit w\xE4hlbarer Kapazit\xE4t. Wird oft am Eingang von schaltenden elektronischen Schaltungen eingesetzt (zwischen Versorgung und Masse) um St\xF6rungen zu vermeiden. Muss \xFCber m\xF6glichst sehr kurze Leitungen/Leiterbahnen angebunden werden.",
      descriptionShort: "w\xE4hlbare Kapazit\xE4t"
    },
    LineBoxNode: {
      name: "Rechteck",
      description: "Ein Element um ein Rechteck (gef\xFCllt oder leer) zu zeichnen.",
      descriptionShort: "Zeichnungselement"
    },
    miniOTOFuse: {
      name: "KFZ Sicherung",
      description: "Eine Schmelzsicherung aus KFZ-Bereich. Ideal f\xFCr Einsatz bei Spannungen bis zu 32V. Bitte nur in Fachgesch\xE4ften kaufen, es werden auf Marktpl\xE4tzen viele billige Nachbauten angeboten, welche nicht wie es soll funktionieren. F\xFCr die Auslegung kann WLED Rechner (www.wled-calculator.github.io) verwendet werden.",
      descriptionShort: "w\xE4hlbar 4-30A"
    },
    FUSE_Board: {
      name: "Sicherugsboard",
      description: "F\xFCr Stromverteilung und Sicherungen.",
      descriptionShort: "4 Kan\xE4le"
    },
    PIR_HCSR501: {
      name: "HC-SR501 PIR Sensor",
      description: "PIR Sensor (Bewegungsmelder) vom Typ HCSR501. Kann mit WLED verwendet werden.",
      descriptionShort: "Bewegungsmelder"
    },
    PLUG_LNPE: {
      name: "Stecker",
      description: "Stecker f\xFCr 230V Steckdose. Achtung: Lebensgefahr! Nur zum Aufbau verwenden, wenn Sie geeignete Kenntnisse besitzen.",
      descriptionShort: "f\xFCr 230V AC"
    },
    PSU_HP: {
      name: "Netzteil",
      description: "Netzteil mit w\xE4hlbarer Spannung / Strom (Leistung). Diese Netzteile besitzen typischerweise hohe Leistungen und werden f\xFCr gr\xF6\xDFere Aufbauten eingesetzt. Netzstecker muss separat angebunden werden.",
      descriptionShort: "w\xE4hlbare V/I"
    },
    PSU_USB: {
      name: "USB Netzteil",
      description: "USB Netzteil mit 5V Ausgangsspannung und w\xE4hlbarem Strom bis zu 5A.",
      descriptionShort: "5V, w\xE4hlbarerer I"
    },
    PSU_USB_WIRES: {
      name: "USB Netzteil",
      description: "USB Netzteil mit 5V Ausgangsspannung, w\xE4hlbarem Strom bis zu 5A und separaten +/- Leitungen",
      descriptionShort: "5V, separate +/- Leitungen"
    },
    Resistor: {
      name: "Widerstand",
      description: "Elektrischer Widerstand w\xE4hlbarer Gr\xF6\xDFe.",
      descriptionShort: "w\xE4hlbarer Wert"
    },
    SN74AHCT125N: {
      name: "Level Shifter",
      description: "Ein f\xFCr WLED empfohlener Level Shifter Typ. Ein Level Shifter ist notwendig um den Steuersignal vom Microcontroller (3.3V Pegel) auf LED-Dateneingang (5V Pegel) anzupassen (bei adressierbaren LEDs). Ohne ein Level Shifter kommt es oft (und bei 12V und 24V LEDs fast immer) zum Flackern der LEDs.",
      descriptionShort: "SN74AHCT125N"
    },
    SolderJoint: {
      name: "L\xF6tverbindung",
      description: "Darstellung einer L\xF6tverbindung, um z.B. einzelne Leitungen miteinander zu verbinden.",
      descriptionShort: "f\xFCr Leitungen etc."
    },
    WAGO_2X: {
      name: "WAGO Klemme 2x",
      description: "Weit verbreitete Verbindungsklemme mit Federklemmanschluss, zweifach.",
      descriptionShort: "Federklemmanschluss"
    },
    WAGO_3X: {
      name: "WAGO Klemme 3x",
      description: "Weit verbreitete Verbindungsklemme mit Federklemmanschluss, dreifach.",
      descriptionShort: "Federklemmanschluss"
    },
    WAGO_5X: {
      name: "WAGO Klemme 5x",
      description: "Weit verbreitete Verbindungsklemme mit Federklemmanschluss, f\xFCnffach.",
      descriptionShort: "Federklemmanschluss"
    },
    WireInfoNode: {
      name: "Wire Info",
      description: "Information \xFCber die Leitung.",
      descriptionShort: " "
    },
    WS2812B_5V_30LPM: {
      name: "WS2812B RGB",
      description: "WS2812 LED Streifen, 5V, 30 LEDs/Meter, einzeln adressierbare LEDs.",
      descriptionShort: "5V, 30 LEDs/Meter"
    },
    WS2812B_5V_74LPM: {
      name: "WS2812B RGB",
      description: "WS2812 LED Streifen, 5V, 74 LEDs/Meter, einzeln adressierbare LEDs.",
      descriptionShort: "5V, 74 LEDs/Meter"
    },
    WS2812B_5V_96LPM: {
      name: "WS2812B RGB",
      description: "WS2812 LED Streifen, 5V, 96 LEDs/Meter, einzeln adressierbare LEDs.",
      descriptionShort: "5V, 96 LEDs/Meter"
    },
    WS2812B_5V_144LPM: {
      name: "WS2812B RGB",
      description: "WS2812 LED Streifen, 5V, 144 LEDs/Meter, einzeln adressierbare LEDs.",
      descriptionShort: "5V, 144 LEDs/Meter"
    },
    SK6812_5V_30LPM: {
      name: "SK6812 RGBW",
      description: "SK6812 RGBW LED Streifen, 5V, 30 LEDs/Meter, einzeln adressierbare LEDs mit separatem Weisskanal.",
      descriptionShort: "5V RGBW, 30 LEDs/Meter"
    },
    SK6812_5V_144LPM: {
      name: "SK6812 RGBW",
      description: "SK6812 RGBW LED Streifen, 5V, 144 LEDs/Meter, einzeln adressierbare LEDs mit separatem Weisskanal.",
      descriptionShort: "5V RGBW, 144 LEDs/Meter"
    },
    MHC_V43: {
      name: "WLED V43 Controller",
      description: "Ein professioneller WLED-Controller f\xFCr 5V, 12V oder 24V adressierbare LEDs. Beinhaltet ESP32 Mikrocontroller, SN74AHCT Level Shifter, Sicherung, Kondensator, EMV Filter. Als optionales Zubeh\xF6r k\xF6nnen Ethernet-Adapter, INMP441 Mikrofon, Line-In Adapter sowie USB Adapter angeschlossen werden.",
      descriptionShort: "ESP32 basiert"
    },
    MHC_V57: {
      name: "WLED PRO V57 Controller",
      description: "Ein professioneller WLED-Controller f\xFCr 5V, 12V oder 24V adressierbare LEDs. Beinhaltet ESP32 Mikrocontroller (mit 8MB Flash  + 2MB PSRAM), SN74AHCT Level Shifter, Sicherung, Kondensator, EMV Filter, iMOSFET. Als optionales Zubeh\xF6r k\xF6nnen Ethernet-Adapter, INMP441 Mikrofon, Line-In Adapter sowie USB Adapter angeschlossen werden.",
      descriptionShort: "ESP32 basiert"
    },
    MHC_SwitchBoard: {
      name: "WLED Switch Board",
      description: "Eine bessere/moderne Alternative f\xFCr Relais Board um LEDs im OFF Zustand komplett auszuschalten. Beinhaltet \xDCberstrom-, \xDCbertemperatur-, Kurzschluss- und Verpolschutz.",
      descriptionShort: "universell f\xFCr 5-24V"
    },
    MHC_PWMBoard: {
      name: "WLED PWM Board",
      description: "Das Board verwendet MOSFETs um mit PWM Signal analoge LED Streifen anzusteuern. 3 Kan\xE4le je max. 5A. \xDCberstrom- , \xDCbertemperatur-, Kurzschluss- und Verpolschutz.",
      descriptionShort: "universell f\xFCr 12-48V"
    },
    MHC_RS485_R: {
      name: "RS-485 Empf\xE4nger",
      description: "RS-485 Empf\xE4nger f\xFCr die Verwendung als Range Extender Empf\xE4nger mit dem RS-485 Adapter.",
      descriptionShort: "RS-485 Empf\xE4nger"
    },
    MHC_RS485_T: {
      name: "RS-485 Sender",
      description: "RS-485 Sender f\xFCr die Verwendung z.B. als Range Extender in Kombination mit dem RS-485 Empf\xE4nger.",
      descriptionShort: "RS-485 Sender"
    },
    MHC_Relay5V: {
      name: "5V Relais Board",
      description: "Ein professionelles Relais-Board f\xFCr die Verwendung in Kombination mit 5V adressierbaren LEDs. Es erlaubt die 5V LED Streifen im Off Zustand durch Relais abzuschalten. Das spart Energie, erh\xF6ht die Lebensdauer von LED Streifen und bringt zus\xE4tzliche Sicherheit. Zwei Pfade erm\xF6glichen zwei separate Steuerungen oder z.B. zwei Einspeisungen zu kontrollieren.",
      descriptionShort: "f\xFCr 5V LEDs"
    },
    MHC_Relay12V: {
      name: "12V Relais Board",
      description: "Ein professionelles Relais-Board f\xFCr die Verwendung in Kombination mit 12V adressierbaren LEDs. Es erlaubt die 12V LED Streifen im Off Zustand durch Relais abzuschalten. Das spart Energie, erh\xF6ht die Lebensdauer von LED Streifen und bringt zus\xE4tzliche Sicherheit. Zwei Pfade erm\xF6glichen zwei separate Steuerungen oder z.B. zwei Einspeisungen zu kontrollieren.",
      descriptionShort: "f\xFCr 12V LEDs"
    },
    MHC_Relay24V: {
      name: "24V Relais Board",
      description: "Ein professionelles Relais-Board f\xFCr die Verwendung in Kombination mit 24V adressierbaren LEDs. Es erlaubt die 24V LED Streifen im Off Zustand durch Relais abzuschalten. Das spart Energie, erh\xF6ht die Lebensdauer von LED Streifen und bringt zus\xE4tzliche Sicherheit. Zwei Pfade erm\xF6glichen zwei separate Steuerungen oder z.B. zwei Einspeisungen zu kontrollieren.",
      descriptionShort: "f\xFCr 24V LEDs"
    },
    AUDIO_SOURCE: {
      name: "Audioquelle",
      description: "Eine generische Quelle f\xFCr Audio-Signal.",
      descriptionShort: "Line-Out"
    },
    LM2596_PCB: {
      name: "LM2596 DC/DC",
      description: "DC/DC (Step-Down) Konverter mit einstellbarer Ausgangsspannung.",
      descriptionShort: "einstellbarer Ausg."
    },
    IRLZ44N: {
      name: "IRLZ44N",
      description: "MOSFET. Dieser Typ ist f\xFCr die Verwendung mit WLED empfohlen und kann f\xFCr die Ansteuerung von analogen LED Streifen verwendet werden.",
      descriptionShort: "N-Kanal MOSFET"
    },
    DCDC_mini: {
      name: "DC/DC mini",
      description: "DC/DC (Step-Down) Konverter mit einstellbarer Ausgangsspannung.",
      descriptionShort: "einstellbarer Ausg."
    },
    WS2814_24V_60LPM: {
      name: "WS2814 RGBW",
      description: "RGBW LED Streifen, adressierbare LEDs in 6er Gruppen (1 logische LED = 6 physikalische).",
      descriptionShort: "24V, 60 LEDs/m"
    },
    WS2813_5V_60LPM: {
      name: "WS2813 RGB",
      description: "RGB LED Streifen mit Backup-Line.",
      descriptionShort: "5V, 60 LEDs/m"
    },
    WS2815_12V_30LPM: {
      name: "WS2815 RGB",
      description: "RGB LED Streifen mit Backup-Line.",
      descriptionShort: "12V, 30 LEDs/m"
    },
    WS2815_12V_96LPM: {
      name: "WS2815 RGB",
      description: "RGB LED Streifen mit Backup-Line.",
      descriptionShort: "12V, 96 LEDs/m"
    },
    WS2815_12V_144LPM: {
      name: "WS2815 RGB",
      description: "RGB LED Streifen mit Backup-Line.",
      descriptionShort: "12V, 144 LEDs/m"
    },
    WS2814_12V_30LPM: {
      name: "WS2814 RGBW",
      description: "RGBW LED Streifen, adressierbare LEDs in 3er Gruppen (1 logische LED = 3 physikalische).",
      descriptionShort: "12V, 30 LEDs/m"
    },
    WS2818_12V_30LPM: {
      name: "WS2818 RGB",
      description: "RGB LED Streifen, adressierbare LEDs in 3er Gruppen (1 logische LED = 3 physikalische).",
      descriptionShort: "12V, 30 LEDs/m"
    },
    FCOB_12V_720LPM: {
      name: "FCOB RGB",
      description: "FCOB RGB LED Streifen, 720 LEDs/m (240 LEDs jeder Farbe pro Meter, 20 logische LEDs/m)",
      descriptionShort: "12V, 720 LEDs/m"
    },
    FCOB_24V_720LPM: {
      name: "FCOB RGB",
      description: "FCOB RGB LED Streifen, 720 LEDs/m (240 LEDs jeder Farbe pro Meter, 20 logische LEDs/m)",
      descriptionShort: "24V, 720 LEDs/m"
    },
    FCOB_24V_784LPM: {
      name: "FCOB RGBW",
      description: "FCOB RGBW LED Streifen, 784 LEDs/m (196 LEDs jeder Farbe pro Meter, 14 logische LEDs/m)",
      descriptionShort: "24V, 784 LEDs/m"
    },
    APA102_5V_30LPM: {
      name: "APA102 RGB",
      description: "APA102 LED Streifen mit Clock Signal, 5V, 30 LEDs/Meter, einzeln adressierbare LEDs.",
      descriptionShort: "5V, 30 LEDs/m"
    },
    AN_WHITE_24V_240LPM: {
      name: "Analog. Weiss",
      description: "Analoges LED Streifen (Weisse 2835 LEDs), 24V, 240 LEDs/Meter, teilbar in 2,5 cm (6 LEDs)",
      descriptionShort: "24V, 240 weisse LEDs/m"
    },
    AN_RGB_CCT_48V_90LPM: {
      name: "Anal. RGB CCT",
      description: "Analoges RGB CCT LED Streifen (5050 LEDs), 48V, 90 LEDs/Meter, teilbar in 16.65 cm (15 LEDs)",
      descriptionShort: "48V, 90 LEDs/m"
    },
    AN_RGB_24V_120LPM: {
      name: "Anal. RGB ",
      description: "Analoges RGB LED Streifen (2835 LEDs), 24V, 120 LEDs/Meter, teilbar in 5 cm (6 LEDs)",
      descriptionShort: "24V, 120 LEDs/m"
    },
    WS2805_24V_60LPM: {
      name: "WS2805 RGBW CCT",
      description: "RGBW CCT LED Streifen (digital), adressierbare LEDs in 36r Gruppen (1 logische LED = 6 physikalische).",
      descriptionShort: "24V, 60 LEDs/m"
    },
    WS2805_12V_60LPM: {
      name: "WS2805 RGBW CCT",
      description: "RGBW CCT LED Streifen (digital), adressierbare LEDs in 36r Gruppen (1 logische LED = 6 physikalische).",
      descriptionShort: "12V, 60 LEDs/m"
    }
  }
};

// src/translations/zh.json
var zh_default = {
  title: "\u6B22\u8FCE\u6765\u5230 WLED \u5E03\u7EBF\u8BBE\u8BA1\u5668\uFF01",
  dragComponents: "\u5C06\u7EC4\u4EF6\u62D6\u5230\u5DE5\u4F5C\u533A\u4EE5\u5F00\u59CB\u8BBE\u8BA1\uFF0C\u6216\u52A0\u8F7D\u793A\u4F8B\u56FE\u7EB8",
  autosave: {
    restoreTitle: "\u53D1\u73B0\u81EA\u52A8\u4FDD\u5B58\u7684\u5E03\u7EBF\u56FE",
    restoreDescription: "\u6B64\u6D4F\u89C8\u5668\u4E2D\u6709\u4E00\u4E2A\u672C\u5730\u81EA\u52A8\u4FDD\u5B58\u7684\u5E03\u7EBF\u56FE\u3002\u8981\u7EE7\u7EED\u4F7F\u7528\u5B83\uFF0C\u8FD8\u662F\u5F00\u59CB\u65B0\u7684\u5E03\u7EBF\u56FE\uFF1F",
    savedAt: "\u81EA\u52A8\u4FDD\u5B58\u65F6\u95F4\uFF1A{{value}}",
    lastManualSaveAt: "\u4E0A\u6B21\u624B\u52A8\u4FDD\u5B58\uFF1A{{value}}",
    documentFileName: "\u6587\u4EF6\u540D\uFF1A{{name}}",
    continueButton: "\u7EE7\u7EED\u81EA\u52A8\u4FDD\u5B58",
    newDiagramButton: "\u5F00\u59CB\u65B0\u5E03\u7EBF\u56FE",
    saveFailedTitle: "\u81EA\u52A8\u4FDD\u5B58\u5931\u8D25",
    saveFailedDescription: "\u65E0\u6CD5\u5728\u6B64\u6D4F\u89C8\u5668\u4E2D\u672C\u5730\u4FDD\u5B58\u8BE5\u5E03\u7EBF\u56FE\u3002"
  },
  componentGroupTypes: {
    controller: "\u63A7\u5236\u5668",
    led: "LED",
    psu: "\u7535\u6E90",
    levelshifter: "\u7535\u5E73\u8F6C\u6362\u5668",
    electronics: "\u7535\u5B50\u5143\u4EF6/\u96F6\u4EF6",
    others: "\u5176\u4ED6\u7EC4\u4EF6"
  },
  buttons: {
    rotate: "\u65CB\u8F6C",
    longer: "\u653E\u5927",
    shorter: "\u7F29\u5C0F"
  },
  tooltip: {
    deleteWire: "\u5220\u9664\u6B64\u8FDE\u63A5",
    selectColor: "\u9009\u62E9\u989C\u8272",
    selectWireLength: "\u9009\u62E9\u5BFC\u7EBF\u957F\u5EA6\uFF08\u7269\u7406\u5C3A\u5BF8\uFF09",
    selectWireCrossSection: "\u9009\u62E9\u5BFC\u7EBF\u6A2A\u622A\u9762\u79EF\uFF08\u7269\u7406\u5C3A\u5BF8\uFF09",
    selectWireWidth: "\u9009\u62E9\u5BFC\u7EBF\u5BBD\u5EA6\uFF08\u7528\u4E8E\u7ED8\u5236\uFF09",
    selectWireNetwork: "\u9009\u62E9\u6574\u4E2A\u7F51\u7EDC",
    clearWireNetwork: "\u6E05\u9664\u7F51\u7EDC\u9009\u62E9",
    putWireInfoNode: "\u6DFB\u52A0\u5BFC\u7EBF\u4FE1\u606F\u6846",
    rerouteWire: "\u4F7F\u7528 Pathfinder \u91CD\u65B0\u5E03\u7EBF",
    startConnection: "\u5F00\u59CB\u8FDE\u63A5",
    closeConnection: "\u5B8C\u6210\u8FDE\u63A5",
    rotateLeft: "\u5411\u5DE6\u65CB\u8F6C",
    rotateRight: "\u5411\u53F3\u65CB\u8F6C",
    delete: "\u5220\u9664",
    copy: "\u590D\u5236",
    enlarge: "\u5EF6\u957F",
    shorten: "\u7F29\u77ED",
    resizeLength: "\u8C03\u6574\u957F\u5EA6",
    switchFilled: "\u586B\u5145 / \u4EC5\u8FB9\u6846",
    increaseTextSize: "\u589E\u5927\u6587\u672C\u5927\u5C0F",
    decreaseTextSize: "\u51CF\u5C0F\u6587\u672C\u5927\u5C0F",
    textSize: "\u6587\u672C\u5927\u5C0F",
    selectFont: "\u9009\u62E9\u5B57\u4F53",
    toggleBold: "\u5207\u6362\u7C97\u4F53",
    textAlign: "\u6587\u672C\u5BF9\u9F50",
    selectMulti: "\u591A\u9009",
    deleteSelected: "\u5220\u9664\u9009\u4E2D\u9879",
    componentInfo: "\u7EC4\u4EF6\u4FE1\u606F",
    simulatable: "\u53EF\u6A21\u62DF",
    switchConnLineType: "\u66F4\u6539\u8FDE\u63A5\u7C7B\u578B",
    ledSimulationOptions: "LED \u4EFF\u771F\u8BBE\u7F6E",
    editComponent: "\u6253\u5F00\u7EC4\u4EF6\u7F16\u8F91\u5668"
  },
  ledSimulationOptions: {
    title: "LED \u4EFF\u771F",
    recommended: "\u63A8\u8350",
    whyButton: "\u4E3A\u4EC0\u4E48\uFF1F",
    whyTitle: "\u4E3A\u4EC0\u4E48\u6709\u8FD9\u4E9B\u9009\u9879\uFF1F",
    whyExplanation: "\u5E02\u9762\u4E0A\u6709\u975E\u5E38\u591A\u79CD LED \u706F\u5E26\u3002\u6709\u4E9B\u706F\u5E26\u4F7F\u7528\u76F8\u540C\u7684\u578B\u53F7\u540D\u79F0\uFF0C\u751A\u81F3\u53EF\u80FD\u6765\u81EA\u540C\u4E00\u5BB6\u5236\u9020\u5546\uFF0C\u4F46\u5B83\u4EEC\u7684\u7535\u6C14\u7279\u6027\u4ECD\u7136\u53EF\u80FD\u660E\u663E\u4E0D\u540C\u3002\u4E3A\u4E86\u5EFA\u7ACB\u6A21\u578B\uFF0C\u6211\u4EEC\u6D4B\u91CF\u4E86\u8BB8\u591A\u706F\u5E26\uFF0C\u5E76\u57FA\u4E8E\u8FD9\u4E9B\u6570\u636E\u5F15\u5165\u4E86\u4E0D\u540C\u7684\u9009\u9879\u3002\u5982\u679C\u4F60\u4E0D\u786E\u5B9A\u81EA\u5DF1\u4F7F\u7528\u7684\u662F\u54EA\u4E00\u79CD\u706F\u5E26\uFF0C\u8BF7\u5148\u4F7F\u7528\u63A8\u8350\u8BBE\u7F6E\u3002\u4F60\u4E5F\u53EF\u4EE5\u7528\u6700\u5DEE\u503C\u8FDB\u884C\u8BA1\u7B97\uFF0C\u4EE5\u68C0\u67E5\u4F60\u7684\u65B9\u6848\u662F\u5426\u8DB3\u591F\u7A33\u5065\u3002",
    unknownOption: "\u672A\u77E5\u9009\u9879\u3002\u8BF7\u4ECE\u5F53\u524D\u6A21\u677F\u66F4\u65B0\u6B64\u7EC4\u4EF6\u3002",
    fields: {
      supplyResistance: "\u6B63\u6781\u8DEF\u5F84 / V+ \u7535\u963B",
      gndResistance: "\u8D1F\u6781\u8DEF\u5F84 / GND \u7535\u963B",
      currentCurve: "LED \u7535\u6D41\u66F2\u7EBF"
    },
    resistance: {
      typical_10mm: {
        name: "\u5178\u578B 10 mm \u706F\u5E26",
        description: "10 mm LED \u706F\u5E26\u7684\u5178\u578B\u94DC\u7B94\u8DEF\u5F84\uFF1A\u6BCF\u7C73 0.12 \u6B27\u59C6\u3002"
      },
      fair_10mm: {
        name: "\u826F\u597D 10 mm \u706F\u5E26",
        description: "10 mm LED \u706F\u5E26\u7684\u826F\u597D\u94DC\u7B94\u8DEF\u5F84\uFF1A\u6BCF\u7C73 0.14 \u6B27\u59C6\u3002"
      },
      typical_12mm_144LPM: {
        name: "\u5178\u578B 12 mm \u706F\u5E26 (144 LED/m)",
        description: "12 mm LED \u706F\u5E26\uFF08\u6BCF\u7C73144\u4E2ALED\uFF09\u7684\u5178\u578B\u94DC\u7B94\u8DEF\u5F84\uFF1A\u6BCF\u7C73 0.06 \u6B27\u59C6\u3002"
      },
      good_10mm: {
        name: "\u4F18\u8D28 10 mm \u706F\u5E26",
        description: "10 mm LED \u706F\u5E26\u7684\u4F18\u8D28\u94DC\u7B94\u8DEF\u5F84\uFF1A\u6BCF\u7C73 0.09 \u6B27\u59C6\u3002"
      },
      poor_10mm: {
        name: "\u8F83\u5DEE 10 mm \u706F\u5E26",
        description: "10 mm LED \u706F\u5E26\u4E2D\u7535\u963B\u8F83\u9AD8\u7684\u94DC\u7B94\u8DEF\u5F84\uFF1A\u6BCF\u7C73 0.24 \u6B27\u59C6\u3002"
      },
      medium_10mm: {
        name: "\u4E2D\u7B49 10 mm \u706F\u5E26",
        description: "10 mm LED \u706F\u5E26\u7684\u4E2D\u7B49\u94DC\u7B94\u8DEF\u5F84\uFF1A\u6BCF\u7C73 0.18 \u6B27\u59C6\u3002"
      },
      typical_3mm: {
        name: "\u5178\u578B 3 mm \u706F\u5E26",
        description: "3 mm LED \u706F\u5E26\u7684\u5178\u578B\u94DC\u7B94\u8DEF\u5F84\uFF1A\u6BCF\u7C73 0.39 \u6B27\u59C6\u3002"
      },
      narrow_fcob_path_good: {
        name: "\u4F18\u8D28\u7A84 FCOB \u94DC\u7B94\u8DEF\u5F84",
        description: "FCOB \u706F\u5E26\u7684\u4F18\u8D28\u94DC\u7B94\u8DEF\u5F84\uFF08\u7A84\u8FB9\uFF0C\u4E0E\u6570\u636E\u8DEF\u5F84\u5171\u7528\uFF09\uFF1A\u6BCF\u7C73 0.12 \u6B27\u59C6\u3002"
      },
      narrow_fcob_path_typical: {
        name: "\u5178\u578B\u7A84 FCOB \u94DC\u7B94\u8DEF\u5F84",
        description: "FCOB \u706F\u5E26\u7684\u5178\u578B\u94DC\u7B94\u8DEF\u5F84\uFF08\u7A84\u8FB9\uFF0C\u4E0E\u6570\u636E\u8DEF\u5F84\u5171\u7528\uFF09\uFF1A\u6BCF\u7C73 0.16 \u6B27\u59C6\u3002"
      },
      narrow_fcob_path_bad: {
        name: "\u8F83\u5DEE\u7A84 FCOB \u94DC\u7B94\u8DEF\u5F84",
        description: "FCOB \u706F\u5E26\u4E2D\u7535\u963B\u8F83\u9AD8\u7684\u94DC\u7B94\u8DEF\u5F84\uFF08\u7A84\u8FB9\uFF0C\u4E0E\u6570\u636E\u8DEF\u5F84\u5171\u7528\uFF09\uFF1A\u6BCF\u7C73 0.22 \u6B27\u59C6\u3002"
      },
      bright_fcob_path_good: {
        name: "\u4F18\u8D28\u9AD8\u529F\u7387 FCOB \u94DC\u7B94\u8DEF\u5F84",
        description: "FCOB \u706F\u5E26\u7684\u4F18\u8D28\u94DC\u7B94\u8DEF\u5F84\uFF08\u5BBD\u8FB9\uFF0C\u5B8C\u5168\u4F7F\u7528\uFF09\uFF1A\u6BCF\u7C73 0.06 \u6B27\u59C6\u3002"
      },
      bright_fcob_path_typical: {
        name: "\u5178\u578B\u9AD8\u529F\u7387 FCOB \u94DC\u7B94\u8DEF\u5F84",
        description: "FCOB \u706F\u5E26\u7684\u5178\u578B\u94DC\u7B94\u8DEF\u5F84\uFF08\u5BBD\u8FB9\uFF0C\u5B8C\u5168\u4F7F\u7528\uFF09\uFF1A\u6BCF\u7C73 0.08 \u6B27\u59C6\u3002"
      },
      bright_fcob_path_bad: {
        name: "\u8F83\u5DEE\u9AD8\u529F\u7387 FCOB \u94DC\u7B94\u8DEF\u5F84",
        description: "FCOB \u706F\u5E26\u4E2D\u7535\u963B\u8F83\u9AD8\u7684\u94DC\u7B94\u8DEF\u5F84\uFF08\u5BBD\u8FB9\uFF0C\u5B8C\u5168\u4F7F\u7528\uFF09\uFF1A\u6BCF\u7C73 0.20 \u6B27\u59C6\u3002"
      }
    },
    currentCurve: {
      ws2814_24v_typical: {
        name: "WS2814 24 V\uFF08\u5178\u578B\uFF09",
        description: "WS2814 24 V \u5178\u578B\u7535\u538B\u76F8\u5173\u7535\u6D41\u66F2\u7EBF\u3002"
      },
      ws2812b_5v_typical: {
        name: "WS2812B 5 V\uFF08\u5178\u578B\uFF09",
        description: "WS2812B RGB 5 V\uFF0C5050 LED \u5C3A\u5BF8\uFF0C\u5178\u578B\u7248\u672C\u3002"
      },
      ws2812b_5v_good: {
        name: "WS2812B 5 V\uFF08\u826F\u597D\uFF09",
        description: "WS2812B RGB 5 V\uFF0C5050 LED \u5C3A\u5BF8\uFF0C\u826F\u597D/\u65B0\u7248\uFF08\u6539\u8FDB\u7684\u989C\u8272\u7A33\u5B9A\u6027\uFF09\u3002"
      },
      ws2812b_eco_5v_typical: {
        name: "WS2812B ECO 5 V\uFF08\u5178\u578B\uFF09",
        description: "WS2812B RGB ECO 5 V\uFF0C5050 LED \u5C3A\u5BF8\uFF0C\u5178\u578B\u7248\u672C\u3002"
      },
      sk6812_5v_typical: {
        name: "SK6812 5 V RGBW\uFF08\u5178\u578B\uFF09",
        description: "SK6812 RGBW 5 V\uFF0C5050 LED \u5C3A\u5BF8\uFF0C\u5178\u578B\u7248\u672C\u3002"
      },
      ws2811_24v_typical: {
        name: "WS2811 24 V\uFF08\u5178\u578B\uFF09",
        description: "WS2811 RGB 24 V\uFF0C5050 LED \u5C3A\u5BF8\uFF0C\u5178\u578B\u7248\u672C\u3002"
      },
      ws2814_12v_typical: {
        name: "WS2814 12 V\uFF08\u5178\u578B\uFF09",
        description: "WS2812B RGBW 12 V\uFF0C5050 LED \u5C3A\u5BF8\uFF0C\u5178\u578B\u7248\u672C\u3002"
      },
      ws28xx_fcob_rgb_24v_720lpm_typical: {
        name: "WS28xx FCOB RGB 24 V\uFF0C720 LEDs/m\uFF08\u5178\u578B\uFF09",
        description: "WS28xx FCOB RGB 24 V\uFF0C720 LEDs/m\uFF0C20 \u4E2A\u903B\u8F91 LED/m\uFF0C\u5178\u578B\u7248\u672C\u3002"
      },
      ws28xx_fcob_rgb_12v_720lpm_typical: {
        name: "WS28xx FCOB RGB 12 V\uFF0C720 LEDs/m\uFF08\u5178\u578B\uFF09",
        description: "WS28xx FCOB RGB 12 V\uFF0C720 LEDs/m\uFF0C20 \u4E2A\u903B\u8F91 LED/m\uFF0C\u5178\u578B\u7248\u672C\u3002"
      },
      ws28xx_fcob_rgbw_24v_784lpm_typical: {
        name: "WS28xx FCOB RGBW 24 V\uFF0C784 LEDs/m\uFF08\u5178\u578B\uFF09",
        description: "WS28xx FCOB RGB 24 V\uFF0C784 LEDs/m\uFF0C14 \u4E2A\u903B\u8F91 LED/m\uFF0C\u5178\u578B\u7248\u672C\u3002"
      },
      sk6812_fcob_rgb_5v_240lpm_typical: {
        name: "SK6812 FCOB RGB 5 V\uFF0C240 LEDs/m\uFF08\u5178\u578B\uFF09",
        description: "SK6812 FCOB RGB 5 V\uFF0C240 LEDs/m\uFF0C80 \u4E2A\u903B\u8F91 LED/m\uFF0C\u5178\u578B\u7248\u672C\u3002"
      },
      apa102_5v_typical: {
        name: "APA102 5 V\uFF08\u5178\u578B\uFF09",
        description: "APA102 RGB 5 V\uFF0C5050 LED \u5C3A\u5BF8\uFF0C\u5178\u578B\u7248\u672C\u3002"
      },
      ws2818_12v_typical: {
        name: "WS2818 12 V\uFF08\u5178\u578B\uFF09",
        description: "WS2818 RGB 12 V\uFF0C5050 LED \u5C3A\u5BF8\uFF0C\u5178\u578B\u7248\u672C\u3002"
      },
      ws2805_12v_typical: {
        name: "WS2805 12 V\uFF08\u5178\u578B\uFF09",
        description: "WS2805 RGBW 12 V\uFF0C5050 LED \u5C3A\u5BF8\uFF0C\u5178\u578B\u7248\u672C\u3002"
      },
      ws2805_24v_typical: {
        name: "WS2805 24 V\uFF08\u5178\u578B\uFF09",
        description: "WS2805 RGBW 24 V\uFF0C5050 LED \u5C3A\u5BF8\uFF0C\u5178\u578B\u7248\u672C\u3002"
      },
      ws2813_5v_typical: {
        name: "WS2813 5 V\uFF08\u5178\u578B\uFF09",
        description: "WS2813 RGB 5 V\uFF0C5050 LED \u5C3A\u5BF8\uFF0C\u5178\u578B\u7248\u672C\u3002"
      },
      ws2815_12v_typical: {
        name: "WS2815 12 V\uFF08\u5178\u578B\uFF09",
        description: "WS2815 RGB 12 V\uFF0C5050 LED \u5C3A\u5BF8\uFF0C\u5178\u578B\u7248\u672C\u3002"
      }
    }
  },
  analogLedSimulationOptions: {
    title: "\u6A21\u62DF LED \u4EFF\u771F",
    recommended: "\u63A8\u8350",
    resetDefaults: "\u6062\u590D\u9ED8\u8BA4\u503C",
    whyButton: "\u4E3A\u4EC0\u4E48\uFF1F",
    whyTitle: "\u4E3A\u4EC0\u4E48\u6709\u9009\u9879\uFF1F",
    whyExplanation: "\u6A21\u62DF LED \u706F\u5E26\u7684\u7535\u6C14\u7279\u6027\u56E0\u5236\u9020\u5546\u548C\u6279\u6B21\u800C\u5F02\u3002\u9009\u9879\u5141\u8BB8\u60A8\u8C03\u6574\u7535\u963B\u503C\u548C LED \u7C7B\u578B\u4EE5\u5339\u914D\u60A8\u7684\u7279\u5B9A\u706F\u5E26\u3002\u5982\u679C\u4E0D\u786E\u5B9A\uFF0C\u8BF7\u4F7F\u7528\u63A8\u8350\u503C\u3002",
    fields: {
      supplyResistance: "\u4F9B\u7535\u8DEF\u5F84\u7535\u963B (Ohm/m)",
      redResistance: "\u7EA2\u8272\u901A\u9053\u7535\u963B (Ohm/m)",
      greenResistance: "\u7EFF\u8272\u901A\u9053\u7535\u963B (Ohm/m)",
      blueResistance: "\u84DD\u8272\u901A\u9053\u7535\u963B (Ohm/m)",
      warmWhiteResistance: "\u6696\u767D\u901A\u9053\u7535\u963B (Ohm/m)",
      whiteResistance: "\u767D\u8272\u901A\u9053\u7535\u963B (Ohm/m)",
      redSeriesResistance: "\u7EA2\u8272 LED \u4E32\u8054\u7535\u963B (Ohm)",
      greenSeriesResistance: "\u7EFF\u8272 LED \u4E32\u8054\u7535\u963B (Ohm)",
      blueSeriesResistance: "\u84DD\u8272 LED \u4E32\u8054\u7535\u963B (Ohm)",
      warmWhiteSeriesResistance: "\u6696\u767D LED \u4E32\u8054\u7535\u963B (Ohm)",
      whiteSeriesResistance: "\u767D\u8272 LED \u4E32\u8054\u7535\u963B (Ohm)",
      redCurrentCurve: "\u7EA2\u8272 LED \u7C7B\u578B",
      greenCurrentCurve: "\u7EFF\u8272 LED \u7C7B\u578B",
      blueCurrentCurve: "\u84DD\u8272 LED \u7C7B\u578B",
      warmWhiteCurrentCurve: "\u6696\u767D LED \u7C7B\u578B",
      whiteCurrentCurve: "\u767D\u8272 LED \u7C7B\u578B",
      segmentsPerMeter: "\u6BCF\u7C73\u6BB5\u6570",
      ledsInSeriesPerSegmentAndColor: "\u6BCF\u6BB5\u6BCF\u8272\u4E32\u8054 LED \u6570"
    },
    currentCurve: {
      white_SMD_LED_2835: {
        name: "\u767D\u8272 SMD 2835 LED",
        description: "\u5178\u578B\u767D\u8272 SMD LED 2.8x3.5 mm \u5C3A\u5BF8"
      },
      red_SMD_RGBWW_LED_5050: {
        name: "RGBWW 5050 LED \u4E2D\u7684\u7EA2\u8272 SMD",
        description: "RGBWW LED \u4E2D\u7684\u5178\u578B\u7EA2\u8272 SMD 5x5 mm \u5C3A\u5BF8"
      },
      green_SMD_RGBWW_LED_5050: {
        name: "RGBWW 5050 LED \u4E2D\u7684\u7EFF\u8272 SMD",
        description: "RGBWW LED \u4E2D\u7684\u5178\u578B\u7EFF\u8272 SMD 5050 5x5 mm \u5C3A\u5BF8"
      },
      blue_SMD_RGBWW_LED_5050: {
        name: "RGBWW 5050 LED \u4E2D\u7684\u84DD\u8272 SMD",
        description: "RGBWW LED \u4E2D\u7684\u5178\u578B\u84DD\u8272 SMD 5050 5x5 mm \u5C3A\u5BF8"
      },
      white_SMD_RGBWW_LED_5050: {
        name: "RGBWW 5050 LED \u4E2D\u7684\u767D\u8272 SMD",
        description: "RGBWW LED \u4E2D\u7684\u5178\u578B\u767D\u8272 SMD 5x5 mm \u5C3A\u5BF8"
      },
      warmWhite_SMD_RGBWW_LED_5050: {
        name: "RGBWW 5050 LED \u4E2D\u7684\u6696\u767D SMD",
        description: "RGBWW LED \u4E2D\u7684\u5178\u578B\u6696\u767D SMD 5050 5x5 mm \u5C3A\u5BF8"
      }
    }
  },
  componentEditor: {
    title: "\u7EC4\u4EF6\u7F16\u8F91\u5668",
    valid: "\u6709\u6548",
    invalid: "\u65E0\u6548",
    actions: {
      new: "\u65B0\u5EFA",
      openCore: "\u6253\u5F00\u5185\u7F6E\u7EC4\u4EF6",
      openLocal: "\u6253\u5F00\u672C\u5730\u8349\u7A3F",
      saveLocal: "\u4FDD\u5B58\u4E3A\u8349\u7A3F",
      importJson: "\u5BFC\u5165 JSON",
      exportJson: "\u5BFC\u51FA JSON",
      backToDesigner: "\u8FD4\u56DE\u8BBE\u8BA1\u5668",
      saveLocalComponent: "\u4FDD\u5B58\u4E3A\u672C\u5730\u7EC4\u4EF6",
      openLocalComponent: "\u6253\u5F00\u672C\u5730\u7EC4\u4EF6",
      addHandle: "\u6DFB\u52A0\u5F15\u811A",
      deleteHandle: "\u5220\u9664\u5F15\u811A",
      addField: "\u6DFB\u52A0\u5B57\u6BB5",
      deleteField: "\u5220\u9664\u5B57\u6BB5",
      addOption: "\u6DFB\u52A0\u9009\u9879",
      addHideCondition: "\u6DFB\u52A0\u6761\u4EF6",
      addTableRow: "\u6DFB\u52A0\u884C",
      undo: "\u64A4\u9500 (Ctrl+Z)",
      redo: "\u91CD\u505A (Ctrl+Shift+Z)",
      addConnection: "\u6DFB\u52A0\u8FDE\u63A5",
      deleteConnection: "\u5220\u9664\u8FDE\u63A5",
      addSimulationElement: "\u6DFB\u52A0\u4EFF\u771F\u5143\u7D20",
      deleteSimulationElement: "\u5220\u9664\u4EFF\u771F\u5143\u7D20",
      addSimulationPort: "\u6DFB\u52A0\u4EFF\u771F\u7AEF\u53E3",
      deleteSimulationPort: "\u5220\u9664\u4EFF\u771F\u7AEF\u53E3",
      uploadImage: "\u4E0A\u4F20\u56FE\u7247",
      removeEmbeddedImage: "\u79FB\u9664\u5D4C\u5165\u56FE\u7247"
    },
    tabs: {
      basics: "\u57FA\u7840",
      geometry: "\u51E0\u4F55",
      handles: "\u5F15\u811A",
      fields: "\u8F93\u5165\u53C2\u6570",
      connections: "\u5185\u90E8\u8FDE\u63A5",
      simulation: "\u4EFF\u771F\u8BBE\u7F6E",
      runtime: "\u8FD0\u884C\u65F6"
    },
    fields: {
      id: "\u7EC4\u4EF6 ID",
      version: "\u7248\u672C",
      name: "\u540D\u79F0",
      descriptionShort: "\u7B80\u77ED\u63CF\u8FF0",
      description: "\u63CF\u8FF0",
      group: "\u5206\u7EC4",
      showName: "\u663E\u793A\u540D\u79F0",
      imageUrl: "\u56FE\u7247 URL",
      imageUrlHint: "\u8F93\u5165\u56FE\u7247 URL \u6216\u4E0A\u4F20\u56FE\u7247\uFF08\u5C06\u5D4C\u5165\u7EC4\u4EF6\uFF09\u3002",
      imageWidth: "\u7EC4\u4EF6\u5BBD\u5EA6 (px)",
      imageHeight: "\u7EC4\u4EF6\u9AD8\u5EA6 (px)",
      rotation: "\u65CB\u8F6C",
      borderWidth: "\u8FB9\u6846\u5BBD\u5EA6",
      lengthStep: "\u7269\u7406\u957F\u5EA6\u6B65\u8FDB",
      rotatable: "\u53EF\u65CB\u8F6C",
      resizableX: "\u53EF\u6CBF X \u8C03\u6574",
      resizableY: "\u53EF\u6CBF Y \u8C03\u6574",
      noBackgroundImage: "\u65E0\u80CC\u666F\u56FE\u7247",
      handleId: "\u5F15\u811A ID",
      handleType: "\u5F15\u811A\u7C7B\u578B",
      functions: "\u529F\u80FD",
      vout: "\u6700\u5927\u8F93\u51FA\u7535\u538B",
      voutDependency: "\u8F93\u51FA\u7535\u538B\u53D6\u81EA",
      fieldId: "\u5B57\u6BB5 ID",
      fieldType: "\u5B57\u6BB5\u7C7B\u578B",
      fieldTypes: {
        number: "\u6570\u5B57",
        select: "\u9009\u62E9"
      },
      fieldValue: "\u503C",
      fieldMin: "\u6700\u5C0F\u503C",
      fieldMax: "\u6700\u5927\u503C",
      fieldStep: "\u6B65\u957F",
      fieldWidth: "\u5B57\u6BB5\u5BBD\u5EA6",
      unit: "\u5355\u4F4D",
      selectedValue: "\u9009\u4E2D\u503C",
      optionValue: "\u503C",
      optionLabel: "\u6807\u7B7E",
      optionX: "\u4F4D\u7F6E X",
      optionY: "\u4F4D\u7F6E Y",
      optionImage: "\u56FE\u7247",
      tableBy: "\u67E5\u627E\u4F9D\u636E",
      tableDefault: "\u9ED8\u8BA4\u503C",
      tableKey: "\u952E",
      connectionKind: "\u8FDE\u63A5\u7C7B\u578B",
      connectionKinds: {
        short: "\u77ED\u63A5",
        fuse: "\u4FDD\u9669\u4E1D"
      },
      fuseId: "\u5F15\u7528\u7684\u8F93\u5165\u5B57\u6BB5",
      nominalCurrent: "\u989D\u5B9A\u7535\u6D41 (A)",
      nominalCurrentField: "\u989D\u5B9A\u7535\u6D41\u5B57\u6BB5",
      nominalCurrentValue: "\u56FA\u5B9A\u503C",
      nominalCurrentFromField: "\u4ECE\u5B57\u6BB5",
      fromHandle: "\u8D77\u59CB\u5F15\u811A",
      toHandle: "\u76EE\u6807\u5F15\u811A",
      elementId: "\u5143\u7D20 ID",
      elementType: "\u5143\u7D20\u7C7B\u578B",
      borderColor: "\u8FB9\u6846\u989C\u8272",
      borderType: "\u8FB9\u6846\u6837\u5F0F",
      borderLineWidth: "\u8FB9\u6846\u7EBF\u5BBD",
      borderRadius: "\u5706\u89D2\u534A\u5F84",
      borderTypes: {
        solid: "\u5B9E\u7EBF",
        dashed: "\u865A\u7EBF",
        dotted: "\u70B9\u7EBF",
        double: "\u53CC\u7EBF",
        none: "\u65E0\u8FB9\u6846",
        transparent: "\u900F\u660E"
      },
      hideConditions: "\u9690\u85CF\u6761\u4EF6",
      hideConditionField: "\u5B57\u6BB5",
      hideConditionValues: "\u9690\u85CF\u7684\u503C",
      relatedToHandle: "\u5F62\u6210\u903B\u8F91\u5F15\u811A\u7EC4\u7684\u5F15\u811A\uFF08\u4F8B\u5982GND\u5F15\u811A\u6700\u8FD1\u7684\u7535\u6E90\u5F15\u811A\uFF09",
      portId: "\u7AEF\u53E3 ID",
      portType: "\u7AEF\u53E3\u7C7B\u578B",
      portHandleId: "\u5F15\u811A",
      portPositiveTerminal: "\u6B63\u6781\u7AEF\u5B50",
      portNegativeTerminal: "\u8D1F\u6781\u7AEF\u5B50",
      handleX: "\u4F4D\u7F6E X",
      handleY: "\u4F4D\u7F6E Y",
      handleWidth: "\u5F15\u811A\u5BBD\u5EA6",
      handleHeight: "\u5F15\u811A\u9AD8\u5EA6",
      xalign: "\u6C34\u5E73\u5BF9\u9F50",
      yalign: "\u5782\u76F4\u5BF9\u9F50",
      postype: "\u5BFC\u7EBF\u8D77\u59CB\u70B9",
      postypeOptions: {
        centered: "\u5C45\u4E2D",
        top: "\u9876\u90E8",
        bottom: "\u5E95\u90E8",
        left: "\u5DE6\u4FA7",
        right: "\u53F3\u4FA7"
      },
      position: "\u4FA7\u9762",
      positionOptions: {
        left: "\u5DE6",
        right: "\u53F3",
        top: "\u4E0A",
        bottom: "\u4E0B"
      },
      position: "\u4FA7\u8FB9",
      applyNodeResizer: "\u542F\u7528\u8282\u70B9\u7F29\u653E\u5668",
      putToBackground: "\u7F6E\u4E8E\u80CC\u666F",
      onlyBorder: "\u4EC5\u663E\u793A\u8FB9\u6846",
      changableColor: "\u5141\u8BB8\u66F4\u6539\u989C\u8272",
      color: "\u989C\u8272",
      changableTextColor: "\u5141\u8BB8\u66F4\u6539\u6587\u672C\u989C\u8272",
      textColor: "\u6587\u672C\u989C\u8272",
      infoText: "\u4FE1\u606F\u6587\u672C",
      infoTextSize: "\u4FE1\u606F\u6587\u672C\u5927\u5C0F",
      infoTextFontFamily: "\u5B57\u4F53",
      infoTextBold: "\u7C97\u4F53\u4FE1\u606F\u6587\u672C",
      infoTextAlign: "\u6587\u672C\u5BF9\u9F50",
      inputFieldsBox: "\u8F93\u5165\u6846",
      inputFieldsBoxBorderType: "\u8FB9\u6846\u7C7B\u578B",
      inputFieldsBoxBorderColor: "\u8FB9\u6846\u989C\u8272",
      inputFieldsBoxBackgroundColor: "\u80CC\u666F\u989C\u8272",
      noBackgroundImageURL: "\u65E0\u80CC\u666F\u56FE (\u8FD0\u884C\u65F6)",
      wireInfoForNodeId: "\u5BFC\u7EBF\u4FE1\u606F\u8282\u70B9 ID",
      correspondingWireSelected: "\u9AD8\u4EAE\u5BF9\u5E94\u5BFC\u7EBF",
      ledSimulationOptions: "LED \u4EFF\u771F\u9009\u9879",
      ledSimulationOptionValues: "LED \u4EFF\u771F\u503C"
    },
    tooltips: {
      vout: "\u6700\u5927\u751F\u6210\u8F93\u51FA\u7535\u538B\uFF08\u7528\u4E8E\u8F93\u51FA\u7AEF\uFF09\u3002",
      voutDependency: "\u8F93\u51FA\u7535\u538B\u53D6\u81EA\u53E6\u4E00\u4E2A\u5F15\u811A\uFF08\u5982\u4F9B\u7535\u8F93\u5165\uFF09\uFF0C\u4E0D\u662F\u56FA\u5B9A\u503C\u3002\u4E0E\u6700\u5927\u8F93\u51FA\u7535\u538B\u4E92\u65A5\u3002",
      toleranceMin: "\u6700\u5C0F\u8F93\u5165\u7535\u538B",
      toleranceMax: "\u6700\u5927\u8F93\u5165\u7535\u538B",
      imax: "\u6700\u5927\u6301\u7EED\u7535\u6D41",
      crossSectionAbsolute: "\u9519\u8BEF\u9650\u503C",
      crossSectionWarning: "\u8B66\u544A\u9650\u503C",
      crossSectionGroup: "\u8FDE\u63A5\u5BFC\u7EBF\u6700\u5927\u5141\u8BB8\u622A\u9762\u79EF",
      repeated: "\u6B64\u5F15\u811A\u6309\u7269\u7406\u6BB5\u91CD\u590D\u3002",
      repeatAtFirst: "\u4EC5\u5728\u7B2C\u4E00\u6BB5\u4E2D\u91CD\u590D\u5F15\u811A\u3002",
      mustBeConnected: "\u5FC5\u987B\u59CB\u7EC8\u8FDE\u63A5",
      changeColorAutomatically: "\u6B64\u5F15\u811A\u7684\u8FB9\u6846\u989C\u8272\u81EA\u52A8\u4ECE\u5BFC\u7EBF\u7EE7\u627F\u3002",
      internallyProtected: "\u6B64\u5F15\u811A\u5177\u6709\u5185\u90E8\u4FDD\u62A4\uFF08\u4F8B\u5982\u9632\u77ED\u8DEF\uFF09\u3002",
      controllableBy: "\u6B64\u8F93\u51FA\u7531\u53E6\u4E00\u4E2A\u5F15\u811A\u7535\u63A7\uFF08\u4F8B\u5982\u7EE7\u7535\u5668\u8F93\u51FA\u7531\u63A7\u5236\u8F93\u5165\u63A7\u5236\uFF09\u3002",
      preferredLineWidth: "\u521D\u59CB\u7EBF\u5BBD (px)",
      postype: "\u5BFC\u7EBF\u5728\u6B64\u5F15\u811A\u4E0A\u7684\u8D77\u59CB\u4F4D\u7F6E\u3002'\u5C45\u4E2D'\u4ECE\u4E2D\u95F4\u5F00\u59CB\uFF0C\u5176\u4ED6\u9009\u9879\u4ECE\u8FB9\u7F18\u5F00\u59CB\u3002\u5E94\u4E0E\u8FDE\u63A5\u8F93\u51FA\u65B9\u5411\u4E00\u81F4\u3002",
      preferredLineDirection: "\u8FDE\u63A5\u8F93\u51FA\u65B9\u5411",
      preferredLineDirections: {
        up: "\u5411\u4E0A",
        down: "\u5411\u4E0B",
        left: "\u5411\u5DE6",
        right: "\u5411\u53F3"
      },
      hideConditions: "\u9690\u85CF\u6B64\u5F15\u811A\u7684\u6761\u4EF6\u3002",
      hide: "\u5728\u975E\u7F16\u8F91\u6A21\u5F0F\u4E0B\u9690\u85CF\u5B57\u6BB5\u3002",
      showNameIfSelected: "\u4EC5\u5728\u9009\u5B9A\u5B57\u6BB5\u65F6\u663E\u793A\u5B57\u6BB5\u540D\u79F0\u3002",
      displayName: "\u5728\u7EC4\u4EF6\u6807\u7B7E\u4E2D\u663E\u793A\u5B57\u6BB5\u540D\u79F0\u3002",
      customImage: "\u4F7F\u7528\u81EA\u5B9A\u4E49\u56FE\u50CF\u4EE3\u66FF\u9ED8\u8BA4\u63A7\u4EF6\u3002",
      nudgeHint: "\u5FAE\u8C03 1 px\uFF08\u6309\u4F4F Shift \u952E\u5FAE\u8C03 10 px\uFF09"
    },
    fieldUi: {
      displayName: "\u663E\u793A\u540D\u79F0",
      hide: "\u9690\u85CF",
      showNameIfSelected: "\u9009\u4E2D\u65F6\u663E\u793A\u540D\u79F0",
      customImage: "\u81EA\u5B9A\u4E49\u56FE\u7247"
    },
    sections: {
      applyHandles: "\u5E94\u7528\u5F15\u811A",
      applyFields: "\u5E94\u7528\u5B57\u6BB5",
      applyConnections: "\u5E94\u7528\u5185\u90E8\u8FDE\u63A5",
      applySimulation: "\u5E94\u7528\u4EFF\u771F",
      applyRuntime: "\u5E94\u7528\u8FD0\u884C\u65F6",
      applyGlobalJson: "\u5E94\u7528\u5B8C\u6574 JSON",
      handlesDescription: "\u4EE5 schema JSON \u7F16\u8F91\u7EC4\u4EF6\u5F15\u811A\u3002\u9A8C\u8BC1\u4F1A\u68C0\u67E5 ID\u3001\u5C3A\u5BF8\u3001\u529F\u80FD\u3001\u9690\u85CF\u6761\u4EF6\u548C\u5F15\u7528\u3002",
      fieldsDescription: "\u4EE5 schema JSON \u7F16\u8F91\u6570\u5B57\u5B57\u6BB5\u548C\u9009\u62E9\u5B57\u6BB5\u3002\u9009\u62E9\u9879\u53EF\u4EE5\u5305\u542B\u53EF\u9009\u56FE\u7247\u5B9A\u4E49\u3002",
      connectionsDescription: "\u4EE5 schema JSON \u7F16\u8F91\u5185\u90E8\u77ED\u63A5\u548C\u4FDD\u9669\u4E1D\u8FDE\u63A5\u3002",
      simulationDescription: "\u4EE5 schema JSON \u7F16\u8F91\u4EFF\u771F\u5B9A\u4E49\uFF1B\u6CA1\u6709\u4EFF\u771F\u6570\u636E\u65F6\u4F7F\u7528 null\u3002",
      runtimeDescription: "\u4EE5 schema JSON \u7F16\u8F91\u5DF2\u6709\u7684\u8FD0\u884C\u65F6 UI \u9009\u9879\uFF1B\u4E0D\u9700\u8981\u65F6\u4F7F\u7528 null\u3002"
    },
    handleFunctions: {
      dig_in: "\u6570\u5B57\u8F93\u5165",
      dig_out: "\u6570\u5B57\u8F93\u51FA",
      dig_clock_in: "\u65F6\u949F\u8F93\u5165",
      dig_clock_out: "\u65F6\u949F\u8F93\u51FA",
      dig_backup_in: "\u5907\u4EFD\u8F93\u5165",
      dig_backup_out: "\u5907\u4EFD\u8F93\u51FA",
      not_connected: "\u672A\u8FDE\u63A5",
      passive: "\u65E0\u6E90",
      an_in: "\u6A21\u62DF\u8F93\u5165",
      an_out: "\u6A21\u62DF\u8F93\u51FA",
      rst: "\u590D\u4F4D",
      suppl_in: "\u4F9B\u7535\u8F93\u5165",
      suppl_out: "\u4F9B\u7535\u8F93\u51FA",
      gnd: "\u63A5\u5730 (GND)",
      usb_full: "USB\uFF08\u6570\u636E+\u4F9B\u7535\uFF09",
      usb_power_out: "USB \u4F9B\u7535\u8F93\u51FA",
      suppl_conn: "\u4F9B\u7535\u8FDE\u63A5",
      general_conn: "\u901A\u7528\u8FDE\u63A5",
      pe_in: "\u4FDD\u62A4\u63A5\u5730\u5165",
      pe_out: "\u4FDD\u62A4\u63A5\u5730\u51FA",
      neutral_in: "\u4E2D\u6027\u7EBF\u5165",
      neutral_out: "\u4E2D\u6027\u7EBF\u51FA",
      line_in: "\u76F8\u7EBF\u5165",
      line_out: "\u76F8\u7EBF\u51FA",
      an_common: "\u6A21\u62DF\u516C\u5171\u7AEF",
      audio_in: "\u97F3\u9891\u8F93\u5165",
      audio_out: "\u97F3\u9891\u8F93\u51FA",
      eth: "\u4EE5\u592A\u7F51\u8FDE\u63A5",
      rs485_A: "RS-485 \u7EBF\u8DEF A",
      rs485_B: "RS-485 \u7EBF\u8DEF B",
      pwm_in_R: "\u6A21\u62DF LED PWM \u7EA2",
      pwm_in_G: "\u6A21\u62DF LED PWM \u7EFF",
      pwm_in_B: "\u6A21\u62DF LED PWM \u84DD",
      pwm_in_W: "\u6A21\u62DF LED PWM \u767D",
      pwm_in_WW: "\u6A21\u62DF LED PWM \u6696\u767D",
      pwm_out: "PWM \u8F93\u51FA"
    },
    simulationElementTypes: {
      resistor: "\u7535\u963B",
      shortBridge: "\u77ED\u63A5\u6865",
      voltageSource: "\u7535\u538B\u6E90",
      currentSource: "\u7535\u6D41\u6E90",
      constantPowerSink: "\u6052\u529F\u7387\u8D1F\u8F7D",
      fuse: "\u4FDD\u9669\u4E1D",
      digitalLed: "\u6570\u5B57 LED",
      dcdcConverter: "DC/DC \u8F6C\u6362\u5668",
      diode: "\u4E8C\u6781\u7BA1",
      analogLed: "\u6A21\u62DF LED"
    },
    simulationTerminals: {
      a: "A",
      b: "B",
      positive: "\u6B63\u6781",
      negative: "\u8D1F\u6781",
      supplyIn: "V+ \u5165",
      supplyOut: "V+ \u51FA",
      gndIn: "GND \u5165",
      gndOut: "GND \u51FA",
      inPositive: "\u8F93\u5165 +",
      inNegative: "\u8F93\u5165 -",
      outPositive: "\u8F93\u51FA +",
      outNegative: "\u8F93\u51FA -",
      anode: "\u9633\u6781",
      cathode: "\u9634\u6781"
    },
    simulationParameters: {
      resistanceOhm: "\u7535\u963B (\u03A9)",
      voltageV: "\u7535\u538B (V)",
      currentLimitA: "\u7535\u6D41\u9650\u5236 (A)",
      voltageDropPctAt150Current: "150% \u8FC7\u6D41\u65F6\u538B\u964D (%)",
      currentA: "\u7535\u6D41 (A)",
      powerW: "\u529F\u7387 (W)",
      minVoltageV: "\u6700\u5C0F\u7535\u538B (V)",
      nominalCurrentA: "\u989D\u5B9A\u7535\u6D41 (A)",
      supplyResistanceOhm: "V+ \u7535\u963B (\u03A9)",
      gndResistanceOhm: "GND \u7535\u963B (\u03A9)",
      ledType: "LED \u7C7B\u578B",
      ledsPerMeter: "\u6BCF\u7C73 LED \u6570",
      physLedsPerLogicLed: "\u7269\u7406 LED / \u903B\u8F91 LED",
      currentCurve: "\u7535\u6D41\u66F2\u7EBF",
      outputVoltageV: "\u8F93\u51FA\u7535\u538B (V)",
      efficiency: "\u6548\u7387",
      outputCurrentLimitA: "\u8F93\u51FA\u7535\u6D41\u9650\u5236 (A)",
      forwardVoltageV: "\u6B63\u5411\u7535\u538B (V)"
    },
    portTypes: {
      usbPowerPair: "USB \u4F9B\u7535\u5BF9"
    },
    preview: {
      title: "\u9884\u89C8",
      selectedHandle: "\u5DF2\u9009\u5F15\u811A",
      selectHandle: "\u9009\u62E9\u5F15\u811A",
      nudge: "\u79FB\u52A8 1 px"
    },
    validation: {
      title: "\u9A8C\u8BC1",
      noIssues: "\u6CA1\u6709\u9A8C\u8BC1\u95EE\u9898\u3002",
      severity: "\u4E25\u91CD\u7A0B\u5EA6",
      path: "\u8DEF\u5F84",
      message: "\u6D88\u606F",
      actions: "\u64CD\u4F5C",
      navigateUi: "\u5728\u7F16\u8F91\u5668\u4E2D\u663E\u793A",
      navigateJson: "\u5728 JSON \u4E2D\u663E\u793A",
      navigationTargetMissing: "\u8BE5\u6761\u76EE\u5DF2\u4E0D\u5B58\u5728\u3002",
      navigationJsonTargetMissing: "\u672A\u627E\u5230\u786E\u5207\u7684 JSON \u4F4D\u7F6E\u3002",
      severityLevels: {
        error: "\u9519\u8BEF",
        warning: "\u8B66\u544A"
      },
      issueMessages: {
        schemaVersion: "\u4EC5\u652F\u6301\u7EC4\u4EF6 schemaVersion 1\u3002",
        componentIdRequired: "\u7EC4\u4EF6 ID \u4E3A\u5FC5\u586B\u9879\u3002",
        componentVersionPositive: "\u7EC4\u4EF6\u7248\u672C\u5FC5\u987B\u662F\u6B63\u6574\u6570\u3002",
        displayNameRequired: "\u663E\u793A\u540D\u79F0\u4E3A\u5FC5\u586B\u9879\u3002",
        descriptionShortRequired: "\u7B80\u77ED\u63CF\u8FF0\u4E3A\u5FC5\u586B\u9879\u3002",
        imageUrlOrAssetRequired: "\u56FE\u7247\u9700\u8981 url \u6216 assetId\u3002",
        imageSizePositive: "\u56FE\u7247\u5BBD\u5EA6\u548C\u9AD8\u5EA6\u5FC5\u987B\u4E3A\u6B63\u6570\u3002",
        handleNameRequired: "\u5F15\u811A\u540D\u79F0\u4E3A\u5FC5\u586B\u9879\u3002",
        handleSizePositive: "\u5F15\u811A\u5BBD\u5EA6\u548C\u9AD8\u5EA6\u5FC5\u987B\u4E3A\u6B63\u6570\u3002",
        imaxNonNegative: "Imax \u5FC5\u987B\u662F\u975E\u8D1F\u6570\u3002",
        maxCrossSectionAbsoluteNonNegative: "maxCrossSectionAbsolute \u5FC5\u987B\u662F\u975E\u8D1F\u6570\u3002",
        maxCrossSectionWarningNonNegative: "maxCrossSectionWarning \u5FC5\u987B\u662F\u975E\u8D1F\u6570\u3002",
        maxCrossSectionWarningSmaller: "maxCrossSectionWarning \u5FC5\u987B\u5C0F\u4E8E maxCrossSectionAbsolute\u3002",
        fieldNameRequired: "\u5B57\u6BB5\u540D\u79F0\u4E3A\u5FC5\u586B\u9879\u3002",
        numberFieldMinMax: "\u6570\u5B57\u5B57\u6BB5 min \u5FC5\u987B\u5C0F\u4E8E\u6216\u7B49\u4E8E max\u3002",
        selectedValueExists: "\u9009\u4E2D\u503C\u5FC5\u987B\u5B58\u5728\u4E8E\u9009\u9879\u4E2D\u3002",
        portTerminalsDifferent: "\u7AEF\u53E3\u7AEF\u5B50\u5FC5\u987B\u4E0D\u540C\u3002",
        assetSizeLimit: "\u5D4C\u5165\u8D44\u6E90\u9650\u5236\u4E3A 256 kB\u3002",
        duplicateId: '{{label}} ID "{{id}}" \u91CD\u590D\u3002',
        idRequired: "{{label}} ID \u4E3A\u5FC5\u586B\u9879\u3002",
        unknownComponentGroup: '\u672A\u77E5\u7EC4\u4EF6\u5206\u7EC4 "{{value}}"\u3002',
        referencedAssetMissing: 'assets \u4E2D\u627E\u4E0D\u5230\u5F15\u7528\u7684\u8D44\u6E90 "{{id}}"\u3002',
        unknownHandleFunction: '\u672A\u77E5\u5F15\u811A\u529F\u80FD "{{value}}"\u3002',
        unknownHandle: '\u672A\u77E5\u5F15\u811A "{{id}}"\u3002',
        unknownField: '\u672A\u77E5\u5B57\u6BB5 "{{id}}"\u3002',
        unknownSelectField: '\u672A\u77E5\u9009\u62E9\u5B57\u6BB5 "{{id}}"\u3002',
        unknownSimulationPortType: '\u672A\u77E5\u4EFF\u771F\u7AEF\u53E3\u7C7B\u578B "{{value}}"\u3002',
        unknownSimulationElementType: '\u672A\u77E5\u4EFF\u771F\u5143\u7D20\u7C7B\u578B "{{value}}"\u3002'
      }
    },
    labels: {
      unnamed: "\u672A\u547D\u540D",
      terminals: "\u7AEF\u5B50",
      parameters: "\u53C2\u6570",
      simulationPorts: "\u7AEF\u53E3",
      translations: "\u7FFB\u8BD1",
      done: "\u5B8C\u6210",
      positionAndSize: "\u4F4D\u7F6E\u548C\u5C3A\u5BF8",
      inputFieldsBox: "\u8F93\u5165\u6846",
      ledSimulationOptions: "\u6570\u5B57 LED \u4EFF\u771F\u9009\u9879",
      analogLedSimulationOptions: "\u6A21\u62DF LED \u4EFF\u771F\u9009\u9879",
      simulationOptions: "\u4EFF\u771F\u9009\u9879",
      runtimeDisplay: "\u663E\u793A",
      runtimeInfoText: "\u4FE1\u606F\u6587\u672C\uFF08\u4EC5InfoText\u7EC4\u4EF6\uFF09",
      runtimeLineBox: "\u8FB9\u6846\u989C\u8272\uFF08\u4EC5\u7ED8\u56FE\u5143\u7D20\u7EC4\u4EF6\uFF09",
      runtimeLayout: "\u5E03\u5C40",
      runtimeConnection: "\u8FDE\u63A5\uFF08\u4EC5WireInfo\u7EC4\u4EF6\uFF09",
      globalJson: "\u5B8C\u6574\u7EC4\u4EF6 JSON",
      handleIdentity: "\u6807\u8BC6",
      handleBorder: "\u8FB9\u6846",
      electricalLimits: "\u7535\u6C14\u9650\u5236",
      handleBehavior: "\u884C\u4E3A",
      lineRouting: "\u5DF2\u8FDE\u63A5\u7684\u8FDE\u63A5",
      pinRelations: "\u5F15\u811A\u5173\u7CFB\uFF08\u7535\u6C14\uFF09",
      resizableGroup: "\u7528\u4E8E\u53EF\u8C03\u6574\u5927\u5C0F\u7684\u7EC4\u4EF6\uFF08\u4F8B\u5982LED\u706F\u5E26\uFF09",
      hideConditionHint: "\u5F53\u6240\u9009\u5B57\u6BB5\u5177\u6709\u6307\u5B9A\u503C\u4E4B\u4E00\u65F6\uFF0C\u8BE5\u5F15\u811A\u5C06\u88AB\u9690\u85CF\u3002",
      tableLookup: "\u8868\u683C\u67E5\u627E",
      fieldIdentity: "\u5B57\u6BB5\u6807\u8BC6",
      numericRange: "\u6570\u503C\u8303\u56F4",
      uiOptions: "\u754C\u9762\u9009\u9879",
      connectionLabel: "\u8FDE\u63A5",
      fuseProperties: "\u4FDD\u9669\u4E1D\u5C5E\u6027"
    },
    editorModes: {
      ui: "\u754C\u9762",
      json: "JSON",
      label: "\u6A21\u5F0F",
      simple: "\u7B80\u5355",
      advanced: "\u9AD8\u7EA7",
      full: "\u5B8C\u6574"
    },
    messages: {
      savedLocal: "\u7EC4\u4EF6\u8349\u7A3F\u5DF2\u4FDD\u5B58\u5230\u672C\u5730\u3002",
      savedLocalComponent: "\u672C\u5730\u7EC4\u4EF6\u5DF2\u4FDD\u5B58\u3002",
      noDrafts: "\u6CA1\u6709\u8349\u7A3F",
      deleteDraftConfirm: "\u5220\u9664\u6B64\u8349\u7A3F\uFF1F",
      saveLocalComponentFailed: "\u65E0\u6CD5\u4FDD\u5B58\u672C\u5730\u7EC4\u4EF6\u3002",
      saveLocalIdMissing: "\u7EC4\u4EF6 ID \u4E0D\u80FD\u4E3A\u7A7A\u3002",
      saveLocalIdConflictCore: "\u5DF2\u5B58\u5728\u540C ID \u7684\u5185\u7F6E\u7EC4\u4EF6\u3002",
      saveLocalIdConflictLocal: "\u5DF2\u5B58\u5728\u540C ID \u7684\u5176\u4ED6\u672C\u5730\u7EC4\u4EF6\u3002",
      imported: "\u7EC4\u4EF6\u5305\u5DF2\u5BFC\u5165\u3002",
      importFailed: "\u65E0\u6CD5\u5BFC\u5165\u7EC4\u4EF6\u5305\u3002",
      invalidJson: "JSON \u65E0\u6548",
      noHandles: "\u8FD8\u6CA1\u6709\u5F15\u811A\u3002\u6DFB\u52A0\u4E00\u4E2A\u5F15\u811A\u540E\u5373\u53EF\u7F16\u8F91\u5176\u5C5E\u6027\u3002",
      noFields: "\u8FD8\u6CA1\u6709\u5B57\u6BB5\u3002\u6DFB\u52A0\u4E00\u4E2A\u5B57\u6BB5\u540E\u5373\u53EF\u7F16\u8F91\u5176\u5C5E\u6027\u3002",
      noOptions: "\u8FD8\u6CA1\u6709\u9009\u9879\u3002\u6DFB\u52A0\u4E00\u4E2A\u9009\u9879\u4EE5\u5F00\u59CB\u3002",
      duplicateValue: "\u91CD\u590D\u7684\u503C",
      noConnections: "\u8FD8\u6CA1\u6709\u8FDE\u63A5\u3002\u6DFB\u52A0\u4E00\u4E2A\u8FDE\u63A5\u540E\u5373\u53EF\u7F16\u8F91\u5176\u5C5E\u6027\u3002",
      noSimulationElements: "\u8FD8\u6CA1\u6709\u4EFF\u771F\u5143\u7D20\u3002\u6DFB\u52A0\u4E00\u4E2A\u4EFF\u771F\u5143\u7D20\u540E\u5373\u53EF\u7F16\u8F91\u5176\u5C5E\u6027\u3002",
      imageUploadFailed: "\u56FE\u7247\u4E0A\u4F20\u5931\u8D25\u3002",
      noSimulationPorts: "\u8FD8\u6CA1\u6709\u4EFF\u771F\u7AEF\u53E3\u3002",
      complexRuntimeHint: "\u590D\u6742\u7684\u8FD0\u884C\u65F6\u9009\u9879\uFF08LED \u4EFF\u771F\u3001\u8F93\u5165\u6846\uFF09\u73B0\u5728\u4F4D\u4E8E\u5404\u81EA\u7684\u6807\u7B7E\u9875\u4E2D\u3002",
      inputFieldsBoxHint: "\u8F93\u5165\u6846\u7684\u4F4D\u7F6E\u548C\u6837\u5F0F\u5728\u4E0B\u65B9\u914D\u7F6E\u3002",
      noLedSimulationOptions: "\u672A\u5B9A\u4E49\u6570\u5B57 LED \u4EFF\u771F\u9009\u9879\u3002",
      noAnalogLedSimulationOptions: "\u672A\u5B9A\u4E49\u6A21\u62DF LED \u4EFF\u771F\u9009\u9879\u3002",
      globalJsonHint: "\u4EE5 JSON \u7F16\u8F91\u5B8C\u6574\u7684\u7EC4\u4EF6\u5B9A\u4E49\u3002\u66F4\u6539\u9002\u7528\u4E8E\u6240\u6709\u6807\u7B7E\u9875\u3002",
      assetList: "\u8D44\u6E90",
      assetListHint: "\u6B64\u5305\u4E2D\u7684\u6240\u6709\u5D4C\u5165\u8D44\u6E90\u3002\u8D44\u6E90\u53EF\u901A\u8FC7 ID \u4ECE\u4E3B\u56FE\u6216\u9009\u62E9\u9009\u9879\u56FE\u7247\u4E2D\u5F15\u7528\u3002",
      noAssets: "\u6CA1\u6709\u8D44\u6E90\u3002\u4E0A\u4F20\u56FE\u7247\u4EE5\u5D4C\u5165\u3002",
      assetUsedAsMainImage: "\u4E3B\u56FE",
      deleteAssetConfirm: "\u5220\u9664\u6B64\u8D44\u6E90\uFF1F\u5F15\u7528\u5C06\u88AB\u4E2D\u65AD\u3002",
      unsavedChangesTitle: "\u672A\u4FDD\u5B58\u7684\u66F4\u6539",
      unsavedChangesConfirm: "\u60A8\u6709\u672A\u4FDD\u5B58\u7684\u66F4\u6539\u3002\u662F\u5426\u8981\u4E22\u5F03\u66F4\u6539\u5E76\u52A0\u8F7D\u65B0\u7EC4\u4EF6\uFF1F",
      discardChanges: "\u4E22\u5F03\u66F4\u6539",
      keepEditing: "\u7EE7\u7EED\u7F16\u8F91",
      editSchemas: "\u7F16\u8F91\u67B6\u6784",
      ledSimSchemaHint: "\u7F16\u8F91\u6BCF\u4E2A\u4EFF\u771F\u952E\u7684\u53EF\u7528\u9009\u9879\u3002\u503C\u4E3A\u9009\u9879 ID\uFF08\u5982 'typical_10mm'\uFF09\u3002",
      analogSimSchemaHint: "\u7F16\u8F91\u6BCF\u4E2A\u4EFF\u771F\u952E\u7684\u8F93\u5165\u5B9A\u4E49\u3002Kind \u51B3\u5B9A\u8F93\u5165\u7C7B\u578B\uFF08resistanceOhm\u3001currentCurve\u3001integer \u7B49\uFF09\u3002"
    },
    autosave: {
      title: "\u627E\u5230\u81EA\u52A8\u4FDD\u5B58\u7684\u8349\u7A3F",
      restore: "\u7EE7\u7EED",
      discard: "\u65B0\u5EFA\u7EC4\u4EF6",
      componentLabel: "\u7EC4\u4EF6",
      savedAt: "\u4FDD\u5B58\u65F6\u95F4"
    }
  },
  popover: {
    selectWireLength: "\u9009\u62E9\u5BFC\u7EBF\u957F\u5EA6\uFF08\u7269\u7406\u5C3A\u5BF8\uFF09\uFF1A",
    selectWireCrossSection: "\u9009\u62E9\u5BFC\u7EBF\u6A2A\u622A\u9762\u79EF\uFF08\u7269\u7406\u5C3A\u5BF8\uFF09\uFF1A",
    selectWireWidth: "\u9009\u62E9\u5BFC\u7EBF\u5BBD\u5EA6\uFF08\u7528\u4E8E\u7ED8\u5236\uFF09\uFF1A",
    startConnection: "\u8BF7\u9009\u62E9\u8D77\u59CB\u5F15\u811A/\u7AEF\u5B50\uFF1A",
    closeConnection: "\u8BF7\u9009\u62E9\u7ED3\u675F\u5F15\u811A/\u7AEF\u5B50\uFF1A"
  },
  select: {
    startConnection: "\u9009\u62E9\u5F15\u811A / \u7AEF\u5B50",
    closeConnection: "\u9009\u62E9\u5F15\u811A / \u7AEF\u5B50"
  },
  message: {
    startPinSelected: "\u8D77\u59CB\u5F15\u811A/\u7AEF\u5B50\u5DF2\u9009\u62E9\u3002\u73B0\u5728\u8BF7\u9009\u62E9\u76EE\u6807\u5F15\u811A/\u7AEF\u5B50\u3002",
    closePinSelected: "\u8FDE\u63A5\u5DF2\u5C31\u7EEA\u3002",
    startPinFirst: "\u8BF7\u5148\u9009\u62E9\u8D77\u59CB\u5F15\u811A/\u7AEF\u5B50\uFF01",
    theSamePin: "\u8D77\u59CB\u5F15\u811A/\u7AEF\u5B50\u4E0E\u7ED3\u675F\u5F15\u811A/\u7AEF\u5B50\u76F8\u540C\uFF01",
    compAddSuccess: "\u5DF2\u6DFB\u52A0\u5230\u56FE\u7EB8\uFF01",
    loadModelSuccess: "WLED \u5E03\u7EBF\u6A21\u578B\u5DF2\u6210\u529F\u52A0\u8F7D\uFF01",
    loadModelSuccessShort: "\u6210\u529F",
    loadingModel: "\u6B63\u5728\u4ECE\u6587\u4EF6\u94FE\u63A5\u52A0\u8F7D\u5E03\u7EBF\u6A21\u578B...",
    loadModelError: "\u65E0\u6CD5\u52A0\u8F7D WLED \u5E03\u7EBF\u6A21\u578B\u3002\u6B64\u94FE\u63A5\u53EF\u80FD\u5DF2\u5931\u6548\u3002",
    loadModelErrorShort: "\u9519\u8BEF",
    loadModelWrongLink: "\u94FE\u63A5\u9519\u8BEF\uFF01\u8BF7\u68C0\u67E5\u3002",
    saveModelSuccess: "\u6A21\u578B\u5DF2\u4FDD\u5B58\u3002",
    saveModelDownloadStarted: "\u6A21\u578B\u4E0B\u8F7D\u5DF2\u5F00\u59CB\u3002",
    saveModelError: "\u65E0\u6CD5\u4FDD\u5B58\u6A21\u578B\u3002",
    componentUpdatesApplied: "\u66F4\u65B0\u5DF2\u5E94\u7528\u3002\u8BF7\u68C0\u67E5\u6B64\u7EC4\u4EF6\u3002",
    componentUpdatesAppliedShort: "\u5DF2\u5E94\u7528\u66F4\u65B0",
    componentUpdatesAvailableTitle: "\u6709\u53EF\u7528\u7684\u7EC4\u4EF6\u66F4\u65B0",
    componentUpdatesAvailableDescription: "\u6B64\u56FE\u7EB8\u4E2D\u6709 {{count}} \u4E2A\u7EC4\u4EF6\u53EF\u4EE5\u66F4\u65B0\u5230\u5F53\u524D\u6A21\u677F\u3002\u73B0\u5728\u66F4\u65B0\u6240\u6709\u7EC4\u4EF6\u5417\uFF1F",
    componentUpdatesApplyAll: "\u5168\u90E8\u66F4\u65B0",
    componentUpdatesSkip: "\u4E0D\u66F4\u65B0",
    componentUpdatesAllApplied: "\u5DF2\u5E94\u7528 {{count}} \u4E2A\u7EC4\u4EF6\u66F4\u65B0\u3002",
    componentUpdatesPinGeometryHint: "\u90E8\u5206\u7EC4\u4EF6\u5DF2\u66F4\u6362\u4E3A\u65B0\u56FE\u7247\uFF0C\u5176\u8FDE\u63A5\u70B9\u53EF\u80FD\u7565\u6709\u79FB\u52A8\u3002\u66F4\u65B0\u540E\u53D7\u5F71\u54CD\u7684\u8FDE\u7EBF\u5C06\u4EE5\u989C\u8272\u6807\u8BB0\uFF1A\u8BF7\u68C0\u67E5\u5E76\u5728\u9700\u8981\u65F6\u8C03\u6574\u3002",
    componentUpdatesSkipRemembered: "\u201C\u4E0D\u66F4\u65B0\u201D\u7684\u9009\u62E9\u4F1A\u4FDD\u5B58\u5728\u56FE\u8868\u4E2D\u3002\u53EA\u6709\u5728\u51FA\u73B0\u66F4\u65B0\u7684\u6A21\u677F\u65F6\u624D\u4F1A\u518D\u6B21\u8BE2\u95EE\u3002\u60A8\u4ECD\u53EF\u5728\u7EC4\u4EF6\u4FE1\u606F\u4E2D\u901A\u8FC7\u201C\u66F4\u65B0\u6B64\u7EC4\u4EF6\u201D\u5355\u72EC\u66F4\u65B0\u7EC4\u4EF6\u3002",
    componentUpdatesWiresMovedTitle: "\u68C0\u67E5\u8FDE\u7EBF",
    componentUpdatesWiresMoved: "{{count}} \u6761\u8FDE\u7EBF\u5DF2\u4EE5\u989C\u8272\u6807\u8BB0\uFF0C\u56E0\u4E3A\u5176\u8FDE\u63A5\u70B9\u53D1\u751F\u4E86\u79FB\u52A8\u3002\u8BF7\u68C0\u67E5\u5E76\u5728\u9700\u8981\u65F6\u8C03\u6574\u3002",
    componentUpdatesClearMarks: "\u6E05\u9664\u6807\u8BB0",
    componentImportTitle: "\u7EC4\u4EF6\u6A21\u578B",
    componentImportDescription: "\u8BE5\u94FE\u63A5\u5305\u542B\u4E00\u4E2A\u7EC4\u4EF6\u6A21\u578B\uFF1A",
    componentImportQuestion: "\u662F\u5426\u8981\u5C06\u6B64\u7EC4\u4EF6\u6DFB\u52A0\u5230\u60A8\u7684\u81EA\u5B9A\u4E49\u7EC4\u4EF6\u4E2D\uFF1F",
    componentImportAdd: "\u6DFB\u52A0",
    componentImportSuccess: "\u7EC4\u4EF6\u5DF2\u6DFB\u52A0\u5230\u81EA\u5B9A\u4E49\u7EC4\u4EF6\u3002",
    componentImportValidationFailed: "\u7EC4\u4EF6\u6A21\u578B\u65E0\u6548\uFF0C\u672A\u4FDD\u5B58\u3002",
    componentImportSaveFailed: "\u65E0\u6CD5\u4FDD\u5B58\u7EC4\u4EF6\u6A21\u578B\u3002",
    componentImportConflictTitle: "\u7EC4\u4EF6\u5DF2\u5B58\u5728",
    componentImportConflictDescription: 'ID \u4E3A "{{id}}" \u7684\u81EA\u5B9A\u4E49\u7EC4\u4EF6\u5DF2\u5B58\u5728\u3002\u662F\u5426\u521B\u5EFA\u65B0\u526F\u672C\uFF1F'
  },
  sidebar: {
    components: {
      title: "\u7EC4\u4EF6",
      searchPlaceholder: "\u641C\u7D22\u7EC4\u4EF6...",
      allGroups: "\u5168\u90E8",
      noResults: "\u672A\u627E\u5230\u7EC4\u4EF6",
      popoverTitle: "\u7EC4\u4EF6\u4FE1\u606F",
      addButtonText: "\u6DFB\u52A0\u5230\u56FE\u7EB8",
      updateButtonText: "\u66F4\u65B0\u6B64\u7EC4\u4EF6",
      updatePopoverTitle: "\u6B64\u7EC4\u4EF6\u7684\u66F4\u6539",
      applyUpdatesButtonText: "\u5E94\u7528\u66F4\u65B0",
      updateExplanation: "\u56FE\u7EB8\u4E2D\u7684\u6B64\u7EC4\u4EF6\u7248\u672C\u65E9\u4E8E\u5E94\u7528\u4E2D\u7684\u5F53\u524D\u7EC4\u4EF6\u3002\u53EF\u4EE5\u4F20\u9012\u4EE5\u4E0B\u66F4\u6539\u3002",
      noUpdateChanges: "\u6CA1\u6709\u53EF\u7528\u66F4\u65B0\u3002",
      updateValueMissing: "\u7F3A\u5931",
      updateChangeProperty: "\u5C5E\u6027",
      updateChangeCurrent: "\u5F53\u524D",
      updateChangeTemplate: "\u6A21\u677F",
      popoverContent: {
        whereToBuy: "\u5728\u54EA\u91CC\u8D2D\u4E70\uFF1F",
        listOfConnections: "\u5F15\u811A/\u7AEF\u5B50\u5217\u8868",
        listOfConnectionsHeading1: "\u5F15\u811A / \u7AEF\u5B50",
        listOfConnectionsHeading2: "\u63CF\u8FF0"
      }
    },
    localComponents: {
      title: "\u81EA\u5B9A\u4E49\u7EC4\u4EF6",
      edit: "\u7F16\u8F91",
      delete: "\u5220\u9664",
      empty: "\u6682\u65E0\u672C\u5730\u7EC4\u4EF6\u3002",
      deleted: "\u672C\u5730\u7EC4\u4EF6\u5DF2\u5220\u9664\u3002",
      imported: "\u672C\u5730\u7EC4\u4EF6\u5DF2\u5BFC\u5165\u3002",
      importFailed: "\u5BFC\u5165\u5931\u8D25\u3002",
      importFromDiagram: "\u4ECE\u56FE\u8868\u5BFC\u5165",
      selectComponentFirst: "\u8BF7\u5728\u56FE\u8868\u4E2D\u9009\u62E9\u4E00\u4E2A\u7EC4\u4EF6\uFF0C\u7136\u540E\u518D\u6B21\u70B9\u51FB\u6B64\u6309\u94AE\u3002",
      conflictTitle: "\u7EC4\u4EF6\u5DF2\u5B58\u5728",
      conflictDescription: 'ID \u4E3A "{{id}}" \u7684\u81EA\u5B9A\u4E49\u7EC4\u4EF6\u5DF2\u5B58\u5728\u3002\u662F\u5426\u8981\u521B\u5EFA\u65B0\u526F\u672C\uFF1F',
      createCopy: "\u521B\u5EFA\u65B0\u526F\u672C",
      cancel: "\u53D6\u6D88",
      importSuccess: "\u7EC4\u4EF6\u5DF2\u4FDD\u5B58\u4E3A\u81EA\u5B9A\u4E49\u7EC4\u4EF6\u3002",
      copySuccess: "\u526F\u672C\u5DF2\u4FDD\u5B58\u4E3A\u81EA\u5B9A\u4E49\u7EC4\u4EF6\u3002",
      validationFailed: "\u7EC4\u4EF6\u5B58\u5728\u9A8C\u8BC1\u9519\u8BEF\u3002\u8BF7\u5728\u7EC4\u4EF6\u7F16\u8F91\u5668\u4E2D\u624B\u52A8\u4FEE\u6B63\u3002",
      saveFailed: "\u7EC4\u4EF6\u65E0\u6CD5\u4FDD\u5B58\u3002",
      share: "\u5206\u4EAB",
      shareTitle: "\u5206\u4EAB\u7EC4\u4EF6",
      shareConfirm: "\u751F\u6210\u94FE\u63A5",
      shareLink: "\u60A8\u7684\u5206\u4EAB\u94FE\u63A5\uFF1A",
      shareFailed: "\u65E0\u6CD5\u751F\u6210\u94FE\u63A5\u3002",
      shareCopied: "\u94FE\u63A5\u5DF2\u590D\u5236\u5230\u526A\u8D34\u677F\u3002",
      close: "\u5173\u95ED",
      addShared: "\u6DFB\u52A0\u5171\u4EAB\u7EC4\u4EF6",
      addSharedTitle: "\u6DFB\u52A0\u5171\u4EAB\u7EC4\u4EF6",
      addSharedDescription: "\u5176\u4ED6\u7528\u6237\u53EF\u4EE5\u521B\u5EFA\u81EA\u5B9A\u4E49\u7EC4\u4EF6\u5E76\u4E0E\u60A8\u5206\u4EAB\u3002\u7C98\u8D34\u4ED6\u4EEC\u521B\u5EFA\u7684\u94FE\u63A5\u6216 ID\uFF1A",
      addSharedInput: "\u7C98\u8D34\u94FE\u63A5\u6216 ID",
      addSharedConfirm: "\u6DFB\u52A0",
      addSharedInvalidLink: "\u94FE\u63A5\u6216 ID \u65E0\u6548\u3002\u8BF7\u68C0\u67E5\u8F93\u5165\u3002",
      addSharedInvalidComponent: "\u8BE5\u94FE\u63A5\u4E0D\u5305\u542B\u6709\u6548\u7EC4\u4EF6\u3002",
      addSharedLoadFailed: "\u65E0\u6CD5\u52A0\u8F7D\u7EC4\u4EF6\u3002",
      addSharedIsDiagram: "\u8BE5\u94FE\u63A5\u5305\u542B\u56FE\u8868\uFF0C\u800C\u975E\u7EC4\u4EF6\u3002"
    },
    check: {
      title: "\u68C0\u67E5\u5E03\u7EBF\u56FE",
      comingSoon: "\u57FA\u4E8E\u89C4\u5219\u7684\u68C0\u67E5\u5C06\u5728\u672A\u6765\u51E0\u4E2A\u6708\u5185\u5B9E\u73B0\u3002\u656C\u8BF7\u671F\u5F85\uFF01",
      buttonRun: "\u7ACB\u5373\u68C0\u67E5\u56FE\u7EB8",
      betaNoticeTitle: "Beta \u7248\u672C",
      betaNoticeDescription: "\u6B64\u56FE\u7EB8\u68C0\u67E5\u4ECD\u5728\u5F00\u53D1\u4E2D\u3002\u95EE\u9898\u68C0\u6D4B\u53EF\u80FD\u4E0D\u5B8C\u6574\u6216\u4E0D\u51C6\u786E\u3002",
      notChecked: "\u5C1A\u672A\u8FD0\u884C\u68C0\u67E5\u3002",
      noIssuesTitle: "\u672A\u53D1\u73B0\u95EE\u9898",
      noIssuesDescription: "\u5F53\u524D\u56FE\u7EB8\u68C0\u67E5\u672A\u53D1\u73B0\u4EFB\u4F55\u95EE\u9898\u3002",
      rulesButton: "\u67E5\u770B\u89C4\u5219",
      rulesModalTitle: "\u5DF2\u5E94\u7528\u7684\u68C0\u67E5\u89C4\u5219",
      rulesModalDescription: "\u68C0\u67E5\u5E03\u7EBF\u56FE\u65F6\u5F53\u524D\u4F1A\u5E94\u7528\u4EE5\u4E0B\u89C4\u5219\u3002",
      issueCount: "\u53D1\u73B0 {{count}} \u4E2A\u7ED3\u679C",
      recommendation: "\u5EFA\u8BAE",
      affectedElements: "\u53D7\u5F71\u54CD\u7684\u5143\u7D20",
      targetTypes: {
        node: "\u7EC4\u4EF6",
        edge: "\u8FDE\u63A5"
      },
      diagnostics: {
        modeLabel: "\u8BCA\u65AD\u6A21\u5F0F",
        suppressedTag: "\u5DF2\u6291\u5236",
        specificity: "\u7279\u5F02\u6027 {{value}}",
        suppressedBy: "\u6291\u5236\u6765\u6E90\uFF1A{{ids}}",
        mode: {
          "user-friendly": "\u666E\u901A",
          diagnostic: "\u6240\u6709\u95EE\u9898",
          "diagnostic-with-suppression-markers": "\u6240\u6709\u95EE\u9898 + \u6807\u8BB0"
        }
      },
      severity: {
        error: "\u9519\u8BEF",
        warning: "\u8B66\u544A",
        info: "\u4FE1\u606F"
      },
      classificationLabels: {
        gnd_net_type: "\u63A5\u5730",
        suppl_net_type: "\u76F4\u6D41\u4F9B\u7535",
        digital_net_type: "\u6570\u5B57\u4FE1\u53F7",
        pwm_net_type: "PWM",
        analog_net_type: "\u6A21\u62DF\u4FE1\u53F7",
        audio_net_type: "\u97F3\u9891",
        eth_net_type: "\u4EE5\u592A\u7F51",
        usb_net_type: "USB",
        rs485_a_net_type: "RS-485 A",
        rs485_b_net_type: "RS-485 B",
        N_net_type: "\u96F6\u7EBF",
        L_net_type: "\u706B\u7EBF",
        PE_net_type: "\u4FDD\u62A4\u63A5\u5730"
      },
      signalLabels: {
        digital: "\u6570\u5B57\u4FE1\u53F7",
        pwm: "PWM",
        analog: "\u6A21\u62DF\u4FE1\u53F7",
        audio: "\u97F3\u9891",
        usb: "USB"
      },
      analogLedColorLabels: {
        red: "\u7EA2\u8272",
        green: "\u7EFF\u8272",
        blue: "\u84DD\u8272",
        white: "\u767D\u8272",
        warmWhite: "\u6696\u767D"
      },
      mainsInputLabels: {
        line: "\u706B\u7EBF",
        neutral: "\u96F6\u7EBF",
        pe: "PE"
      },
      rulePlaceholders: {
        signal: "\u4FE1\u53F7",
        mainsInput: "\u5E02\u7535"
      },
      invalidWireReasons: {
        "missing-node": "\u7EC4\u4EF6\u7F3A\u5931",
        "missing-handle": "\u5F15\u811A\u7F3A\u5931",
        "hidden-handle": "\u5F15\u811A\u5DF2\u9690\u85CF"
      },
      issues: {
        diagramEmpty: {
          title: "\u56FE\u7EB8\u4E3A\u7A7A",
          shortDescription: "\u56FE\u7EB8\u4E2D\u5C1A\u672A\u6DFB\u52A0\u4EFB\u4F55\u7EC4\u4EF6\u3002",
          description: "\u53EA\u6709\u5728\u56FE\u7EB8\u4E2D\u5B58\u5728\u7EC4\u4EF6\u548C\u5BFC\u7EBF\u540E\uFF0C\u68C0\u67E5\u624D\u80FD\u63D0\u4F9B\u6280\u672F\u63D0\u793A\u3002",
          recommendation: "\u8BF7\u5148\u6DFB\u52A0\u7EC4\u4EF6\uFF0C\u7136\u540E\u518D\u6B21\u8FD0\u884C\u68C0\u67E5\u3002"
        }
      },
      rules: {
        "network-rules": {
          title: "\u7F51\u7EDC\u89C4\u5219",
          description: "\u68C0\u67E5\u7EC4\u4EF6\u8FDE\u63A5\u7F51\u7EDC\u4E2D\u7684\u57FA\u7840\u95EE\u9898\u3002",
          issues: {
            groundMissing: {
              title: "\u6CA1\u6709\u8FDE\u63A5\u63A5\u5730\u7F51\u7EDC",
              shortDescription: "\u5B58\u5728 GND \u5F15\u811A\uFF0C\u4F46\u672A\u627E\u5230\u5DF2\u8FDE\u63A5\u7684\u63A5\u5730\u7F51\u7EDC\u3002",
              description: "\u56FE\u4E2D\u81F3\u5C11\u6709\u4E00\u4E2A GND \u5F15\u811A\uFF0C\u4F46\u6CA1\u6709\u4EFB\u4F55 GND \u5F15\u811A\u88AB\u63A5\u7EBF\u3002\u9700\u8981\u63A5\u5730\u53C2\u8003\u7684\u7EC4\u4EF6\u5E94\u8FDE\u63A5\u5230\u516C\u5171\u63A5\u5730\u3002",
              recommendation: "\u5C06\u76F8\u5173\u7EC4\u4EF6\u7684 GND \u5F15\u811A\u8FDE\u63A5\u5728\u4E00\u8D77\u3002"
            },
            groundMultiple: {
              title: "\u5B58\u5728\u591A\u4E2A\u5206\u79BB\u7684\u63A5\u5730\u7F51\u7EDC",
              shortDescription: "\u6240\u6709 GND \u8FDE\u63A5\u5E94\u5C5E\u4E8E\u540C\u4E00\u4E2A\u516C\u5171\u63A5\u5730\u7F51\u7EDC\u3002",
              description: "\u53D1\u73B0 {{count}} \u4E2A\u5206\u79BB\u7684\u63A5\u5730\u7F51\u7EDC\u3002\u56E0\u6B64\u7535\u8DEF\u7684\u4E0D\u540C\u90E8\u5206\u7F3A\u5C11\u5171\u540C\u53C2\u8003\u70B9\u3002",
              recommendation: "\u5C06\u8FD9\u4E9B\u5206\u79BB\u7684\u63A5\u5730\u7F51\u7EDC\u8FDE\u63A5\u5728\u4E00\u8D77\u3002"
            },
            mainsLowVoltageMixed: {
              title: "\u5E02\u7535\u4E0E\u4F4E\u538B\u7EBF\u8DEF\u76F8\u8FDE",
              shortDescription: "\u4E00\u4E2A\u7F51\u7EDC\u5C06 L/N \u4E0E\u4F4E\u538B\u6216\u4FE1\u53F7\u7AEF\u5B50\u8FDE\u63A5\u5728\u4E00\u8D77\u3002",
              description: "\u8BE5\u7F51\u7EDC\u5305\u542B {{classifications}}\u3002\u5E02\u7535\u4E0D\u5F97\u4E0E GND\u3001\u76F4\u6D41\u4F9B\u7535\u6216\u4FE1\u53F7\u7F51\u7EDC\u76F8\u8FDE\u3002",
              recommendation: "\u5C06\u5E02\u7535\u5E03\u7EBF\u4E0E\u4F4E\u538B\u53CA\u4FE1\u53F7\u5E03\u7EBF\u4E25\u683C\u5206\u5F00\u3002"
            },
            peActiveMixed: {
              title: "\u4FDD\u62A4\u63A5\u5730\u8FDE\u63A5\u5230\u5E26\u7535\u7EBF\u8DEF",
              shortDescription: "PE \u7F51\u7EDC\u8FDE\u63A5\u5230\u4E86\u5E26\u7535\u4F9B\u7535\u7EBF\u8DEF\u6216\u4FE1\u53F7\u7F51\u7EDC\u3002",
              description: "\u8BE5\u7F51\u7EDC\u5305\u542B {{classifications}}\u3002PE \u4E0D\u5F97\u4E0E L\u3001N\u3001\u76F4\u6D41\u4F9B\u7535\u6216\u4FE1\u53F7\u8FDE\u63A5\u3002",
              recommendation: "\u5C06 PE \u4E0E\u5E26\u7535\u5BFC\u4F53\u548C\u4FE1\u53F7\u8FDE\u63A5\u5206\u5F00\u3002"
            },
            rs485Mixed: {
              title: "RS-485 A \u548C B \u88AB\u8FDE\u63A5\u5728\u4E00\u8D77",
              shortDescription: "\u4E00\u4E2A\u7F51\u7EDC\u5C06 RS-485_A \u4E0E RS-485_B \u8FDE\u63A5\u5728\u4E00\u8D77\u3002",
              description: "\u5DEE\u5206 RS-485 \u7EBF\u8DEF A \u548C B \u4E0D\u5F97\u76F8\u4E92\u8FDE\u63A5\u3002",
              recommendation: "\u5C06 RS485_A \u548C RS485_B \u5206\u6210\u4E24\u4E2A\u72EC\u7ACB\u7F51\u7EDC\u3002"
            },
            mixedClassifications: {
              title: "\u4E0D\u540C\u8F93\u51FA\u7C7B\u578B\u88AB\u8FDE\u63A5\u5728\u4E00\u8D77",
              shortDescription: "\u4E00\u4E2A\u7F51\u7EDC\u5305\u542B\u591A\u4E2A\u7F51\u7EDC\u7C7B\u522B\u3002",
              description: "\u8BE5\u7F51\u7EDC\u540C\u65F6\u5305\u542B {{classifications}}\u3002\u8FD9\u8868\u793A\u4E0D\u540C\u7C7B\u578B\u7684\u8F93\u51FA\u88AB\u8FDE\u63A5\u5728\u4E00\u8D77\u3002",
              recommendation: "\u5C06\u4E0D\u540C\u8F93\u51FA\u7C7B\u578B\u5206\u79BB\u5230\u5404\u81EA\u72EC\u7ACB\u7684\u7F51\u7EDC\u4E2D\u3002"
            },
            multipleSupplySources: {
              title: "\u591A\u4E2A\u72EC\u7ACB\u7535\u538B\u6E90\u88AB\u8FDE\u63A5\u5728\u4E00\u8D77",
              shortDescription: "\u4E00\u4E2A\u4F9B\u7535\u7F51\u7EDC\u5305\u542B\u591A\u4E2A\u72EC\u7ACB\u7535\u538B\u6E90\u3002",
              description: "\u8BE5\u7F51\u7EDC\u5305\u542B {{count}} \u4E2A\u72EC\u7ACB\u7535\u538B\u6E90\uFF1A{{sources}}\u3002",
              recommendation: "\u5206\u79BB\u8FD9\u4E9B\u7535\u538B\u6E90\uFF0C\u6216\u786E\u8BA4\u540C\u4E00\u7F51\u7EDC\u4E2D\u53EA\u6709\u8F6C\u63A5/\u4F20\u9012\u7684\u8F93\u51FA\u3002"
            },
            signalSinkWithoutSource: {
              title: "{{signal}}\u8F93\u5165\u6CA1\u6709\u4FE1\u53F7\u6E90",
              shortDescription: "\u4E00\u4E2A {{signal}} \u8F93\u5165\u5DF2\u63A5\u7EBF\uFF0C\u4F46\u7F51\u7EDC\u4E2D\u6CA1\u6709\u5339\u914D\u7684\u4FE1\u53F7\u6E90\u3002",
              description: "\u8BE5\u7F51\u7EDC\u5305\u542B {{sinks}}\uFF0C\u4F46\u6CA1\u6709\u5339\u914D\u7684 {{signal}} \u8F93\u51FA\u3002",
              recommendation: "\u5C06\u8BE5\u8F93\u5165\u8FDE\u63A5\u5230\u5339\u914D\u7684\u8F93\u51FA\uFF0C\u6216\u68C0\u67E5\u76F8\u5173\u7EC4\u4EF6\u7684\u5F15\u811A\u529F\u80FD\u3002"
            },
            digitalSignalVoltageMismatch: {
              title: "\u6570\u5B57\u7535\u5E73\u4E0D\u5339\u914D",
              shortDescription: "\u4E00\u4E2A\u6570\u5B57\u8F93\u5165\u7531\u4E0D\u517C\u5BB9\u7684\u8F93\u51FA\u7535\u538B\u9A71\u52A8\u3002",
              description: "{{input}} \u5141\u8BB8 {{min}} V \u5230 {{max}} V\uFF0C\u4F46\u8FDE\u63A5\u5230\u4E86\u4E0D\u517C\u5BB9\u7684\u6570\u5B57\u8F93\u51FA\uFF1A{{sources}}\u3002",
              recommendation: "\u4F7F\u7528\u5408\u9002\u7684\u7535\u5E73\u8F6C\u6362\u5668\uFF0C\u6216\u5C06\u8BE5\u8F93\u5165\u8FDE\u63A5\u5230\u5141\u8BB8\u7535\u538B\u8303\u56F4\u5185\u7684\u6570\u5B57\u8F93\u51FA\u3002"
            },
            multipleSignalSources: {
              title: "\u8FDE\u63A5\u4E86\u591A\u4E2A {{signal}} \u6E90",
              shortDescription: "\u4E00\u4E2A {{signal}} \u7F51\u7EDC\u5305\u542B\u591A\u4E2A\u8F93\u51FA\u3002",
              description: "\u8BE5\u7F51\u7EDC\u8FDE\u63A5\u4E86\u591A\u4E2A {{signal}} \u6E90\uFF1A{{sources}}\u3002",
              recommendation: "\u5206\u79BB\u8FD9\u4E9B\u8F93\u51FA\uFF0C\u786E\u4FDD\u6BCF\u4E2A\u4FE1\u53F7\u7F51\u7EDC\u53EA\u6709\u4E00\u4E2A\u4FE1\u53F7\u6E90\u3002"
            },
            supplyInputWithoutSource: {
              title: "\u4F9B\u7535\u8F93\u5165\u6CA1\u6709\u7535\u538B\u6E90",
              shortDescription: "\u4E00\u4E2A\u4F9B\u7535\u8F93\u5165\u5DF2\u63A5\u7EBF\uFF0C\u4F46\u7F51\u7EDC\u4E2D\u6CA1\u6709\u7535\u538B\u6E90\u3002",
              description: "\u8BE5\u7F51\u7EDC\u5305\u542B\u4F9B\u7535\u8F93\u5165\uFF08{{inputs}}\uFF09\uFF0C\u4F46\u6CA1\u6709\u72EC\u7ACB\u7684 suppl_out \u8F93\u51FA\u3002",
              recommendation: "\u5C06\u8BE5\u7F51\u7EDC\u8FDE\u63A5\u5230\u5408\u9002\u7684\u7535\u538B\u6E90\u3002"
            },
            supplySourceWithoutConsumer: {
              title: "\u4F9B\u7535\u7F51\u7EDC\u6CA1\u6709\u8D1F\u8F7D",
              shortDescription: "\u4E00\u4E2A\u4F9B\u7535\u8F93\u51FA\u5DF2\u63A5\u7EBF\uFF0C\u4F46\u6CA1\u6709\u8FDE\u63A5\u4F9B\u7535\u8F93\u5165\u3002",
              description: "\u8BE5\u7F51\u7EDC\u5305\u542B\u7535\u538B\u6E90\uFF0C\u4F46\u6CA1\u6709\u8BC6\u522B\u5230\u4F9B\u7535\u8D1F\u8F7D\u3002",
              recommendation: "\u68C0\u67E5\u8BE5\u4F9B\u7535\u662F\u5426\u5E94\u7EE7\u7EED\u8FDE\u63A5\u5230\u5E26\u6709\u4F9B\u7535\u8F93\u5165\u7684\u7EC4\u4EF6\u3002"
            },
            supplyVoltageMismatch: {
              title: "\u4F9B\u7535\u7535\u538B\u4E0D\u5339\u914D",
              shortDescription: "\u6E90\u7535\u538B\u4E0E\u4F9B\u7535\u7F51\u7EDC\u4E2D\u7684\u67D0\u4E9B\u5F15\u811A\u5BB9\u5DEE\u4E0D\u5339\u914D\u3002",
              description: "\u8BE5\u7535\u6E90\u63D0\u4F9B {{voltage}} V\uFF0C\u4F46\u81F3\u5C11\u4E00\u4E2A\u5DF2\u8FDE\u63A5\u5F15\u811A\u4E0D\u5141\u8BB8\u8BE5\u7535\u538B\u8303\u56F4\uFF1A{{inputs}}\u3002",
              recommendation: "\u8C03\u6574\u4F9B\u7535\u7535\u538B\uFF0C\u6216\u5C06\u5141\u8BB8\u7535\u538B\u8303\u56F4\u4E0D\u540C\u7684\u7EC4\u4EF6\u5206\u79BB\u3002"
            },
            wireConnectedToHiddenOrMissingHandle: {
              title: "\u5BFC\u7EBF\u6307\u5411\u7F3A\u5931\u7684\u5F15\u811A",
              shortDescription: "\u5BFC\u7EBF\u7EC8\u6B62\u4E8E\u7F3A\u5931\u6216\u9690\u85CF\u7684\u5F15\u811A\u3002",
              description: "\u5BFC\u7EBF {{wire}} \u65E0\u6CD5\u5728 {{side}} \u4FA7\u7535\u6C14\u8FDE\u63A5\u5230 {{handle}} \u5F15\u811A\uFF1A{{reason}}\u3002",
              recommendation: "\u5C06\u5BFC\u7EBF\u91CD\u65B0\u8FDE\u63A5\u5230\u53EF\u89C1\u4E14\u5B58\u5728\u7684\u5F15\u811A\u3002"
            },
            mainsWireConnectedToLowVoltageComponent: {
              title: "\u5E02\u7535\u8FDE\u63A5\u5230\u4E86\u4E0D\u5408\u9002\u7684\u7EC4\u4EF6",
              shortDescription: "L/N/PE \u7F51\u7EDC\u8FDE\u63A5\u5230\u4E86\u975E\u5E02\u7535\u7AEF\u5B50\u3002",
              description: "{{component}} \u4E0A\u7684 {{handle}} \u4F4D\u4E8E\u5E02\u7535\u7F51\u7EDC\u4E2D\uFF0C\u4F46\u5B83\u4E0D\u662F L/N/PE \u7AEF\u5B50\u3002",
              recommendation: "\u79FB\u9664\u6B64\u8FDE\u63A5\uFF0C\u5E76\u4EC5\u4F7F\u7528\u9002\u7528\u4E8E\u5E02\u7535\u7535\u538B\u7684\u7AEF\u5B50\u3002"
            },
            groundAndSupplyPolaritySwapped: {
              title: "\u6B63\u6781\u4F9B\u7535\u4E0E GND \u88AB\u8FDE\u63A5\u5728\u4E00\u8D77",
              shortDescription: "\u4E00\u4E2A\u7F51\u7EDC\u540C\u65F6\u5305\u542B\u63A5\u5730\u548C\u76F4\u6D41\u4F9B\u7535\u3002",
              description: "GND \u548C\u4F9B\u7535\u7AEF\u5B50\u5728\u6B64\u7F51\u7EDC\u4E2D\u76F8\u8FDE\u3002\u8FD9\u5F88\u53EF\u80FD\u662F\u6781\u6027\u63A5\u53CD\u6216\u77ED\u8DEF\u3002",
              recommendation: "\u5206\u79BB\u6B63\u6781\u4F9B\u7535\u548C GND \u8FDE\u63A5\uFF0C\u5E76\u68C0\u67E5\u6781\u6027\u3002"
            },
            supplyVoltageUnknown: {
              title: "\u4F9B\u7535\u7535\u538B\u672A\u77E5",
              shortDescription: "\u4F9B\u7535\u7F51\u7EDC\u4E2D\u6709\u4E00\u4E2A\u65E0\u6CD5\u786E\u5B9A\u7535\u538B\u7684\u7535\u6E90\u3002",
              description: "{{source}} \u7684\u4F9B\u7535\u8FDE\u63A5\u5230\u4E86\u8F93\u5165\u7AEF\uFF0C\u4F46\u65E0\u6CD5\u89E3\u6790\u7535\u538B\u503C\u3002",
              recommendation: "\u5728\u7535\u6E90\u6216\u76F8\u5173\u5B57\u6BB5\u4E0A\u8BBE\u7F6E\u7535\u538B\u503C\u3002"
            },
            signalOutputWithoutConsumer: {
              title: "{{signal}} \u8F93\u51FA\u6CA1\u6709\u8D1F\u8F7D",
              shortDescription: "\u4FE1\u53F7\u8F93\u51FA\u5DF2\u63A5\u7EBF\uFF0C\u4F46\u6CA1\u6709\u5230\u8FBE\u5339\u914D\u7684\u8F93\u5165\u3002",
              description: "{{source}} \u5DF2\u8FDE\u63A5\uFF0C\u4F46\u672A\u627E\u5230\u5339\u914D\u7684 {{signal}} \u8F93\u5165\u3002",
              recommendation: "\u5C06\u4FE1\u53F7\u8FDE\u63A5\u5230\u5339\u914D\u7684\u8F93\u5165\uFF0C\u6216\u79FB\u9664\u672A\u4F7F\u7528\u7684\u8FDE\u63A5\u3002"
            },
            dataDirectionWrong: {
              title: "\u6570\u636E\u65B9\u5411\u4E0D\u5408\u7406",
              shortDescription: "LED \u6570\u636E\u7F51\u7EDC\u53EA\u8FDE\u63A5\u4E86\u8F93\u51FA\u7AEF\u6216\u53EA\u8FDE\u63A5\u4E86\u8F93\u5165\u7AEF\u3002",
              description: "\u8FD9\u4E9B\u6570\u636E\u7AEF\u5B50\u6CA1\u6709\u5F62\u6210\u5408\u7406\u7684\u6E90\u5230\u63A5\u6536\u7AEF\u8FDE\u63A5\uFF1A{{handles}}\u3002",
              recommendation: "\u6309\u6B63\u786E\u65B9\u5411\u5C06 DATA_out \u8FDE\u63A5\u5230 DATA_in\u3002"
            },
            clockedLedClockMissing: {
              title: "\u65F6\u949F\u7EBF\u7F3A\u5931\u6216\u4E0D\u5339\u914D",
              shortDescription: "\u5E26\u65F6\u949F\u7684 LED \u706F\u5E26\u6709\u6570\u636E\u8FDE\u63A5\uFF0C\u4F46\u6CA1\u6709\u5339\u914D\u7684\u65F6\u949F\u8FDE\u63A5\u3002",
              description: "{{component}} \u9700\u8981\u4E0E DATA \u5339\u914D\u7684\u65F6\u949F\u7EBF\u3002\u95EE\u9898\uFF1A{{reason}}",
              recommendation: "\u5C06 Clock_in \u8FDE\u63A5\u5230\u72EC\u7ACB\u4E14\u5339\u914D\u7684\u6570\u5B57\u65F6\u949F\u4FE1\u53F7\u3002",
              reasons: {
                unconnected: "Clock_in \u672A\u8FDE\u63A5\u3002",
                ledChainMismatch: "\u5728 LED \u5230 LED \u4E32\u63A5\u65F6\uFF0CClock_in \u6CA1\u6709\u6765\u81EA\u540C\u4E00\u4E0A\u6E38\u706F\u5E26\u7684\u5339\u914D\u65F6\u949F\u8F93\u51FA\u3002",
                sameAsData: "Clock \u548C Data \u4F7F\u7528\u4E86\u540C\u4E00\u4FE1\u53F7\u8DEF\u5F84\u3002",
                supply: "Clock_in \u8FDE\u63A5\u5230\u4E86\u4F9B\u7535\u7535\u538B\u3002",
                groundOrBias: "Clock_in \u8FDE\u63A5\u5230\u4E86 GND \u6216\u504F\u7F6E\u7F51\u7EDC\u3002",
                noDigitalSource: "Clock_in \u6CA1\u6709\u53EF\u5230\u8FBE\u7684\u6570\u5B57\u8F93\u51FA\u6E90\u3002",
                ledDataOrBackupNet: "\u65F6\u949F\u8DEF\u5F84\u540C\u65F6\u4E5F\u9A71\u52A8 LED Data_in \u6216 Backup_in\u3002",
                differentController: "Data \u548C Clock \u6765\u81EA\u4E0D\u540C\u7684\u63A7\u5236\u5668\u3002",
                noControllerOrigin: "Data \u6765\u81EA\u63A7\u5236\u5668\uFF0C\u4F46 Clock \u6CA1\u6709\u53EF\u786E\u8BA4\u7684\u63A7\u5236\u5668\u6E90\u3002"
              }
            },
            digitalBackupPairMismatch: {
              title: "\u5907\u7528\u6570\u636E\u7EBF\u4E0D\u5339\u914D",
              shortDescription: "Backup_in \u5E76\u975E\u6765\u81EA\u4E0A\u6E38 LED \u706F\u5E26\u5339\u914D\u7684 Backup_out\u3002",
              description: "{{component}} \u7684\u6570\u636E\u6765\u81EA {{source}}\uFF0C\u4F46\u5907\u7528\u7EBF\u4E0D\u662F\u6765\u81EA\u540C\u4E00\u6761\u706F\u5E26\u3002",
              recommendation: "\u5C06 Backup_in \u8FDE\u63A5\u5230\u540C\u4E00\u4E0A\u6E38\u706F\u5E26\u7684 Backup_out\u3002"
            },
            digitalBackupInputTiedToData: {
              title: "Backup_in \u8FDE\u63A5\u5230\u4E86\u6570\u636E\u7EBF",
              shortDescription: "Backup_in \u8FDE\u63A5\u5230\u6570\u636E\u7F51\u7EDC\u53EF\u4EE5\u5BB9\u5FCD\uFF0C\u4F46\u5EFA\u8BAE\u8FDE\u63A5\u5230 GND\u3002",
              description: "{{component}} \u4E0D\u662F\u4E0B\u6E38\u706F\u5E26\u3002Backup_in \u4F4D\u4E8E\u6570\u636E\u7F51\u7EDC\u800C\u4E0D\u662F GND\u3002",
              recommendation: "\u4F18\u5148\u5C06 Backup_in \u8FDE\u63A5\u5230 GND\u3002"
            },
            digitalBackupInputNotGrounded: {
              title: "Backup_in \u672A\u8FDE\u63A5\u5230 GND",
              shortDescription: "\u7B2C\u4E00\u6761 LED \u706F\u5E26\u7684 Backup_in \u672A\u8FDE\u63A5\u5230 GND\u3002",
              description: "{{component}} \u4E0D\u662F\u7531\u4E0A\u4E00\u6761 LED \u706F\u5E26\u4F9B\u7ED9\u6570\u636E\u3002Backup_in \u5FC5\u987B\u8FDE\u63A5\u5230 GND\u3002",
              recommendation: "\u5C06 Backup_in \u8FDE\u63A5\u5230 GND\u3002"
            },
            fuseBypassed: {
              title: "\u4FDD\u9669\u4E1D\u88AB\u65C1\u8DEF",
              shortDescription: "\u4FDD\u9669\u4E1D\u8F93\u5165\u548C\u8F93\u51FA\u5728\u5916\u90E8\u88AB\u76F4\u63A5\u8FDE\u63A5\u3002",
              description: "{{component}} \u4E2D\u4FDD\u9669\u4E1D\u7684\u4E24\u4FA7\u5728\u5916\u90E8\u5C5E\u4E8E\u540C\u4E00\u7F51\u7EDC\u3002\u4FDD\u62A4\u529F\u80FD\u88AB\u65C1\u8DEF\u3002",
              recommendation: "\u79FB\u9664\u8DE8\u63A5\u4FDD\u9669\u4E1D\u7684\u5916\u90E8\u6865\u63A5\u3002"
            },
            usbPowerPairInvalid: {
              title: "USB \u4F9B\u7535\u8FDE\u63A5\u65E0\u6548",
              shortDescription: "USB \u4F9B\u7535\u5FC5\u987B\u5C06\u4E00\u4E2A USB \u7535\u6E90\u76F4\u63A5\u8FDE\u63A5\u5230\u4E00\u4E2A USB \u8BBE\u5907\u3002",
              description: "\u6B64 USB \u4F9B\u7535\u7F51\u7EDC\u4E0D\u662F\u70B9\u5BF9\u70B9\u8FDE\u63A5\uFF1A{{reason}}\u3002",
              recommendation: "\u4F7F\u7528\u4E00\u6839\u76F4\u63A5 USB \u7EBF\uFF0C\u5C06\u4E00\u4E2A USB \u7535\u6E90\u8F93\u51FA\u8FDE\u63A5\u5230\u4E00\u4E2A USB \u8BBE\u5907\uFF0C\u4E0D\u8981\u4F7F\u7528\u5206\u652F\u6216\u989D\u5916\u7AEF\u5B50\u3002"
            },
            wireWithoutPhysicalParameters: {
              title: "\u7535\u6E90\u5BFC\u7EBF\u7F3A\u5C11\u7269\u7406\u53C2\u6570",
              shortDescription: "\u7535\u6E90\u3001GND \u6216 USB \u5BFC\u7EBF\u7F3A\u5C11\u957F\u5EA6\u6216\u6A2A\u622A\u9762\u79EF\u3002",
              description: "\u6B64\u5BFC\u7EBF\u4F4D\u4E8E\u4F9B\u7535\u3001GND \u6216 USB \u7F51\u7EDC\u4E2D\uFF0C\u4F46\u7F3A\u5C11\u957F\u5EA6\u6216\u6A2A\u622A\u9762\u79EF\u3002",
              recommendation: "\u4E3A\u6B64\u5BFC\u7EBF\u8BBE\u7F6E\u957F\u5EA6\u548C\u6A2A\u622A\u9762\u79EF\u3002"
            },
            sourceWireCrossSectionTooSmall: {
              title: "\u7535\u6E90\u9644\u8FD1\u5BFC\u7EBF\u8FC7\u7EC6",
              shortDescription: "\u76F4\u63A5\u8FDE\u63A5\u5230\u7535\u6E90\u7684\u5BFC\u7EBF\u65E0\u6CD5\u627F\u53D7\u8BE5\u7535\u6E90\u9650\u6D41\u503C\u3002",
              description: "\u8FD9\u6839\u5BFC\u7EBF\u76F4\u63A5\u8FDE\u63A5\u5230\u7535\u6E90\u3002\u5BFC\u7EBF\u53EF\u627F\u8F7D {{ampacity}} A\uFF0C\u9700\u8981 {{required}} A\u3002",
              recommendation: "\u8BF7\u9009\u62E9\u66F4\u5927\u7684\u622A\u9762\u79EF\uFF0C\u6216\u4F7F\u7528\u9650\u6D41\u503C\u66F4\u4F4E\u7684\u7535\u6E90\u3002"
            },
            sourceGroundWireCrossSectionTooSmall: {
              title: "\u7535\u6E90\u9644\u8FD1 GND \u5BFC\u7EBF\u8FC7\u7EC6",
              shortDescription: "\u76F4\u63A5\u8FDE\u63A5\u5230\u7535\u6E90\u7684 GND \u5BFC\u7EBF\u65E0\u6CD5\u627F\u53D7\u8BE5\u7535\u6E90\u9650\u6D41\u503C\u3002",
              description: "\u8FD9\u6839 GND \u5BFC\u7EBF\u76F4\u63A5\u8FDE\u63A5\u5230\u7535\u6E90\u3002\u5BFC\u7EBF\u53EF\u627F\u8F7D {{ampacity}} A\uFF0C\u9700\u8981 {{required}} A\u3002",
              recommendation: "\u8BF7\u9009\u62E9\u66F4\u5927\u7684\u622A\u9762\u79EF\uFF0C\u6216\u4F7F\u7528\u9650\u6D41\u503C\u66F4\u4F4E\u7684\u7535\u6E90\u3002\u6216\u8005\uFF0C\u5BF9 GND \u5BFC\u7EBF\u8FDB\u884C\u5E03\u7EBF\u6216\u7EDD\u7F18\u5904\u7406\uFF0C\u786E\u4FDD\u5373\u4F7F\u5728\u6545\u969C\u60C5\u51B5\u4E0B\u4E5F\u4E0D\u4F1A\u4E0E\u4F9B\u7535\u5BFC\u7EBF\u53D1\u751F\u77ED\u8DEF\u3002"
            },
            unfusedSupplyWireCrossSectionTooSmall: {
              title: "\u672A\u7194\u65AD\u4FDD\u62A4\u7684\u4F9B\u7535\u5BFC\u7EBF\u8FC7\u7EC6",
              shortDescription: "\u76F4\u63A5\u8FDE\u63A5\u7535\u6E90\u7684\u4F9B\u7535\u7F51\u7EDC\u4E2D\u6709\u4E00\u6839\u5BFC\u7EBF\u8FC7\u7EC6\u3002",
              description: "\u8FD9\u6839\u5BFC\u7EBF\u4F4D\u4E8E\u76F4\u63A5\u8FDE\u63A5\u7535\u6E90\u7684\u7F51\u7EDC\u4E2D\u3002\u5BFC\u7EBF\u53EF\u627F\u8F7D {{ampacity}} A\uFF0C\u9700\u8981 {{required}} A\u3002",
              recommendation: "\u8BF7\u9009\u62E9\u66F4\u5927\u7684\u622A\u9762\u79EF\u3001\u9650\u6D41\u503C\u66F4\u4F4E\u7684\u7535\u6E90\uFF0C\u6216\u5728\u4E2D\u95F4\u52A0\u5165\u5408\u9002\u7684\u4FDD\u9669\u4E1D\u3002"
            },
            fusedSupplyWireCrossSectionTooSmall: {
              title: "\u4FDD\u9669\u4E1D\u540E\u7684\u4F9B\u7535\u5BFC\u7EBF\u8FC7\u7EC6",
              shortDescription: "\u4FDD\u9669\u4E1D\u989D\u5B9A\u7535\u6D41\u4E0E\u5BFC\u7EBF\u622A\u9762\u79EF\u4E0D\u5339\u914D\u3002",
              description: "\u8FD9\u6839\u5BFC\u7EBF\u6240\u5728\u7F51\u7EDC\u901A\u8FC7\u4FDD\u9669\u4E1D\u8FDE\u63A5\u5230\u7535\u6E90\u3002\u4FDD\u9669\u4E1D\u989D\u5B9A\u7535\u6D41\u76F8\u5BF9\u4E8E {{ampacity}} A \u7684\u5BFC\u7EBF\u8F7D\u6D41\u80FD\u529B\u8FC7\u9AD8\u3002",
              recommendation: "\u589E\u5927\u5BFC\u7EBF\u622A\u9762\u79EF\uFF1B\u5982\u679C\u8D1F\u8F7D\u4E0D\u9700\u8981\u8FD9\u4E48\u5927\u7535\u6D41\uFF0C\u8BF7\u964D\u4F4E\u4FDD\u9669\u4E1D\u989D\u5B9A\u503C\u3002"
            },
            ledSupplyInputNotAdequatelyProtected: {
              title: "LED \u4F9B\u7535\u8F93\u5165\u4FDD\u62A4\u4E0D\u8DB3",
              shortDescription: "\u6570\u5B57 LED \u7684\u4F9B\u7535\u8F93\u5165\u6CA1\u6709\u88AB\u7535\u6E90\u6216\u4FDD\u9669\u4E1D\u5145\u5206\u9650\u6D41\u3002",
              description: "{{input}} \u6700\u591A\u53EF\u627F\u8F7D {{limit}} A\uFF0C\u4F46\u6CA1\u6709\u88AB\u7535\u6E90\u6216\u4FDD\u9669\u4E1D\u5145\u5206\u9650\u5236\u3002",
              recommendation: "\u5728\u7535\u6E90\u548C LED \u8F93\u5165\u4E4B\u95F4\u52A0\u5165\u5408\u9002\u7684\u4FDD\u9669\u4E1D\uFF0C\u6216\u4F7F\u7528\u9650\u6D41\u503C\u66F4\u4F4E\u7684\u7535\u6E90\u3002"
            },
            componentGroundWireCrossSectionSmallerThanSupply: {
              title: "GND \u5BFC\u7EBF\u5C0F\u4E8E\u4F9B\u7535\u5BFC\u7EBF",
              shortDescription: "\u7EC4\u4EF6\u4E0A\u7684 GND \u5BFC\u7EBF\u5C0F\u4E8E\u5DF2\u8FDE\u63A5\u7684\u4F9B\u7535\u5BFC\u7EBF\u3002",
              description: "GND \u5BFC\u7EBF\u4E3A {{crosssection}} mm2\uFF1B\u53C2\u8003\u4F9B\u7535\u5BFC\u7EBF\u4E3A {{required}} mm2\u3002",
              recommendation: "GND \u5BFC\u7EBF\u901A\u5E38\u5E94\u81F3\u5C11\u4E0E\u5BF9\u5E94\u4F9B\u7535\u5BFC\u7EBF\u7684\u622A\u9762\u79EF\u76F8\u540C\u3002\u8BF7\u4ED4\u7EC6\u68C0\u67E5\u8BE5\u8FDE\u63A5\u3002"
            },
            ledGroundWireCrossSectionSmallerThanSupply: {
              title: "LED GND \u5BFC\u7EBF\u5C0F\u4E8E\u4F9B\u7535\u5BFC\u7EBF",
              shortDescription: "LED \u8FDE\u63A5\u533A\u57DF\u7684 GND \u5BFC\u7EBF\u5C0F\u4E8E\u672C\u5730\u6216\u6700\u8FD1\u7684\u4F9B\u7535\u5BFC\u7EBF\u3002",
              description: "GND \u5BFC\u7EBF\u4E3A {{crosssection}} mm2\uFF1B\u53C2\u8003\u4F9B\u7535\u5BFC\u7EBF\u4E3A {{required}} mm2\u3002",
              recommendation: "GND \u5BFC\u7EBF\u901A\u5E38\u5E94\u81F3\u5C11\u4E0E\u4F9B\u7535\u5BFC\u7EBF\u7684\u622A\u9762\u79EF\u76F8\u540C\u3002\u8BF7\u4ED4\u7EC6\u68C0\u67E5\u8BE5\u8FDE\u63A5\u3002"
            },
            connectorGroundWireCrossSectionSmallerThanBranch: {
              title: "GND \u4E3B\u5E72\u5C0F\u4E8E\u5206\u652F",
              shortDescription: "\u8FDE\u63A5\u4EF6\u4E4B\u95F4\u7684 GND \u5BFC\u7EBF\u5C0F\u4E8E\u540E\u7EED GND \u5206\u652F\u3002",
              description: "\u8FD9\u6839 GND \u5BFC\u7EBF\u4E3A {{crosssection}} mm2\uFF1B\u540E\u7EED\u5206\u652F\u9700\u8981 {{required}} mm2\u3002",
              recommendation: "\u7531\u4E8E\u56FE\u4E2D\u6CA1\u6709\u5B9E\u9645\u5E03\u7EBF\u65B9\u5F0F\uFF0C\u6B64\u8B66\u544A\u53EF\u80FD\u662F\u5047\u9633\u6027\u3002\u8BF7\u624B\u52A8\u68C0\u67E5\u8BE5\u4F4D\u7F6E\u3002"
            },
            pinWireCrossSectionTooLarge: {
              title: "\u5BFC\u7EBF\u65E0\u6CD5\u63A5\u5230\u6B64\u7AEF\u5B50",
              shortDescription: "\u6B64\u5BFC\u7EBF\u6A2A\u622A\u9762\u79EF\u5BF9\u8BE5\u5F15\u811A\u8FC7\u5927\u3002",
              description: "{{handle}} \u8FDE\u63A5\u4E86\u4E00\u6839 {{total}} mm2 \u7684\u5BFC\u7EBF\u3002\u6700\u5927\u5141\u8BB8 {{limit}} mm2\u3002\u8BE5\u5BFC\u7EBF\u6A2A\u622A\u9762\u79EF\u8FC7\u5927\uFF0C\u4E0D\u80FD\u53EF\u9760\u5730\u62E7\u7D27\u6216\u710A\u63A5\u5230\u6B64\u7AEF\u5B50\u3002",
              recommendation: "\u8BF7\u4F7F\u7528\u622A\u9762\u79EF\u8F83\u5C0F\u7684\u5BFC\u7EBF\uFF0C\u6216\u4F7F\u7528\u5408\u9002\u7684\u5206\u914D\u5668/\u9002\u914D\u5668\u3002\u5728\u5F88\u591A\u60C5\u51B5\u4E0B\uFF0C\u4E5F\u53EF\u4EE5\u4F7F\u7528\u4E00\u6BB5\u8F83\u77ED\u4E14\u622A\u9762\u79EF\u8F83\u5C0F\u7684\u5BFC\u7EBF\u4F5C\u4E3A\u4E2D\u95F4\u8FDE\u63A5\u6BB5\u3002"
            },
            pinTotalCrossSectionTooLarge: {
              title: "\u591A\u6839\u5BFC\u7EBF\u65E0\u6CD5\u4E00\u8D77\u63A5\u5230\u6B64\u7AEF\u5B50",
              shortDescription: "\u8FDE\u63A5\u5230\u8BE5\u5F15\u811A\u7684\u5BFC\u7EBF\u603B\u6A2A\u622A\u9762\u79EF\u8FC7\u5927\u3002",
              description: "{{handle}} \u8FDE\u63A5\u7684\u5BFC\u7EBF\u603B\u6A2A\u622A\u9762\u79EF\u4E3A {{total}} mm2\u3002\u6700\u5927\u5141\u8BB8 {{limit}} mm2\u3002\u8FD9\u4E9B\u5BFC\u7EBF\u7684\u603B\u6A2A\u622A\u9762\u79EF\u8FC7\u5927\uFF0C\u4E0D\u80FD\u4E00\u8D77\u53EF\u9760\u5730\u62E7\u7D27\u6216\u710A\u63A5\u5230\u6B64\u7AEF\u5B50\u3002",
              recommendation: "\u51CF\u5C0F\u8BE5\u5F15\u811A\u4E0A\u7684\u603B\u6A2A\u622A\u9762\u79EF\uFF0C\u6216\u4F7F\u7528\u5408\u9002\u7684\u5206\u7EBF\u7AEF\u5B50\u3002"
            },
            pinWireCrossSectionDifficult: {
              title: "\u5BFC\u7EBF\u53EF\u80FD\u8F83\u96BE\u8FDE\u63A5",
              shortDescription: "\u6B64\u5BFC\u7EBF\u6A2A\u622A\u9762\u79EF\u4ECD\u5141\u8BB8\u7528\u4E8E\u8BE5\u5F15\u811A\uFF0C\u4F46\u5DF2\u63A5\u8FD1\u56F0\u96BE\u8303\u56F4\u3002",
              description: "{{handle}} \u8FDE\u63A5\u4E86\u4E00\u6839 {{total}} mm2 \u7684\u5BFC\u7EBF\u3002\u4ECE {{limit}} mm2 \u8D77\uFF0C\u5C06\u5BFC\u7EBF\u8FDE\u63A5\u6216\u710A\u63A5\u5230\u6B64\u5F15\u811A\u53EF\u80FD\u4F1A\u6BD4\u8F83\u56F0\u96BE\u3002",
              recommendation: "\u68C0\u67E5\u6B64\u8FDE\u63A5\u662F\u5426\u5BB9\u6613\u53EF\u9760\u5B8C\u6210\uFF0C\u5E76\u786E\u8BA4\u8BE5\u6A2A\u622A\u9762\u79EF\u662F\u5426\u786E\u6709\u5FC5\u8981\uFF0C\u6216\u662F\u5426\u53EF\u4EE5\u51CF\u5C0F\u3002\u5982\u679C\u4F7F\u7528\u8F83\u5927\u7684\u6A2A\u622A\u9762\u79EF\u662F\u4E3A\u4E86\u51CF\u5C0F\u538B\u964D\uFF0C\u901A\u5E38\u53EF\u4EE5\u5728\u5F15\u811A\u5904\u76F4\u63A5\u710A\u63A5\u4E00\u5C0F\u6BB5\u8F83\u7EC6\u7684\u5BFC\u7EBF\u4F5C\u4E3A\u8FC7\u6E21\u3002\u4F46\u4ECD\u9700\u6CE8\u610F\u8F7D\u6D41\u80FD\u529B\uFF0C\u5E76\u5728\u56FE\u4E2D\u51C6\u786E\u5EFA\u6A21\u8BE5\u8FC7\u6E21\u6BB5\u3002"
            },
            pinTotalCrossSectionDifficult: {
              title: "\u591A\u6839\u5BFC\u7EBF\u53EF\u80FD\u8F83\u96BE\u4E00\u8D77\u8FDE\u63A5",
              shortDescription: "\u8FDE\u63A5\u5230\u8BE5\u5F15\u811A\u7684\u5BFC\u7EBF\u603B\u6A2A\u622A\u9762\u79EF\u4ECD\u5141\u8BB8\uFF0C\u4F46\u5DF2\u63A5\u8FD1\u56F0\u96BE\u8303\u56F4\u3002",
              description: "{{handle}} \u8FDE\u63A5\u7684\u5BFC\u7EBF\u603B\u6A2A\u622A\u9762\u79EF\u4E3A {{total}} mm2\u3002\u4ECE {{limit}} mm2 \u8D77\uFF0C\u5C06\u8FD9\u4E9B\u5BFC\u7EBF\u4E00\u8D77\u8FDE\u63A5\u6216\u710A\u63A5\u5230\u6B64\u5F15\u811A\u53EF\u80FD\u4F1A\u6BD4\u8F83\u56F0\u96BE\u3002",
              recommendation: "\u68C0\u67E5\u6B64\u8FDE\u63A5\u662F\u5426\u5BB9\u6613\u53EF\u9760\u5B8C\u6210\uFF0C\u5E76\u786E\u8BA4\u8FD9\u4E9B\u6A2A\u622A\u9762\u79EF\u662F\u5426\u786E\u6709\u5FC5\u8981\uFF0C\u6216\u662F\u5426\u53EF\u4EE5\u51CF\u5C0F\u3002\u5982\u679C\u4F7F\u7528\u8F83\u5927\u7684\u6A2A\u622A\u9762\u79EF\u662F\u4E3A\u4E86\u51CF\u5C0F\u538B\u964D\uFF0C\u901A\u5E38\u53EF\u4EE5\u5728\u5F15\u811A\u5904\u76F4\u63A5\u710A\u63A5\u4E00\u5C0F\u6BB5\u8F83\u7EC6\u7684\u5BFC\u7EBF\u4F5C\u4E3A\u8FC7\u6E21\u3002\u4F46\u4ECD\u9700\u6CE8\u610F\u8F7D\u6D41\u80FD\u529B\uFF0C\u5E76\u5728\u56FE\u4E2D\u51C6\u786E\u5EFA\u6A21\u8BE5\u8FC7\u6E21\u6BB5\u3002"
            },
            duplicateParallelWire: {
              title: "\u91CD\u590D\u7684\u5E76\u8054\u8FDE\u63A5",
              shortDescription: "\u591A\u6761\u5BFC\u7EBF\u8FDE\u63A5\u4E86\u540C\u4E00\u5BF9\u5F15\u811A\u3002",
              description: "{{count}} \u6761\u5BFC\u7EBF\u8FDE\u63A5\u4E86\u540C\u4E00\u5BF9\u5F15\u811A\u3002",
              recommendation: "\u79FB\u9664\u610F\u5916\u91CD\u590D\u7684\u5BFC\u7EBF\u3002"
            }
          }
        },
        "component-rules": {
          title: "\u7EC4\u4EF6\u89C4\u5219",
          description: "\u68C0\u67E5\u5355\u4E2A\u7EC4\u4EF6\u7684\u57FA\u7840\u8981\u6C42\u3002",
          issues: {
            requiredPinUnconnected: {
              title: "\u5FC5\u63A5\u5F15\u811A\u672A\u8FDE\u63A5",
              shortDescription: "\u67D0\u4E2A\u7EC4\u4EF6\u6709\u5FC5\u987B\u8FDE\u63A5\u7684\u5F15\u811A\u3002",
              description: "{{component}} \u5B58\u5728\u672A\u8FDE\u63A5\u7684\u5FC5\u63A5\u5F15\u811A\uFF1A{{handles}}\u3002",
              recommendation: "\u8FDE\u63A5\u8BE5\u7EC4\u4EF6\u4E0A\u6240\u6709\u6807\u8BB0\u4E3A\u5FC5\u987B\u8FDE\u63A5\u7684\u5F15\u811A\u3002"
            },
            groundMissing: {
              title: "\u7EC4\u4EF6\u6CA1\u6709\u63A5\u5730",
              shortDescription: "\u5E26 GND \u5F15\u811A\u7684\u7EC4\u4EF6\u672A\u8FDE\u63A5\u5230\u63A5\u5730\u3002",
              description: "{{component}} \u5177\u6709 GND \u5F15\u811A\uFF0C\u4F46\u6CA1\u6709\u4EFB\u4F55\u4E00\u4E2A\u8FDE\u63A5\u5230\u63A5\u5730\u7F51\u7EDC\u3002",
              recommendation: "\u5C06\u8BE5\u7EC4\u4EF6\u7684\u81F3\u5C11\u4E00\u4E2A GND \u5F15\u811A\u8FDE\u63A5\u5230\u516C\u5171\u63A5\u5730\u7F51\u7EDC\u3002"
            },
            powerMissing: {
              title: "\u7EC4\u4EF6\u6CA1\u6709\u4F9B\u7535",
              shortDescription: "\u5E26\u4F9B\u7535\u8F93\u5165\u7684\u7EC4\u4EF6\u672A\u4F9B\u7535\u3002",
              description: "{{component}} \u5177\u6709\u4F9B\u7535\u6216 USB \u8F93\u5165\uFF0C\u4F46\u6CA1\u6709\u4EFB\u4F55\u4F9B\u7535\u8F93\u5165\u8FDE\u63A5\u5230\u5305\u542B\u5176\u4ED6\u7EC4\u4EF6 suppl_out \u5F15\u811A\u7684\u4F9B\u7535\u7F51\u7EDC\uFF0C\u4E5F\u6CA1\u6709 USB \u7AEF\u5B50\u8FDE\u63A5\u5230 USB \u7F51\u7EDC\u3002",
              recommendation: "\u5C06\u4F9B\u7535\u8F93\u5165\u8FDE\u63A5\u5230\u5408\u9002\u7684\u5916\u90E8\u7535\u538B\u6E90\uFF0C\u6216\u5C06 USB \u7AEF\u5B50\u8FDE\u63A5\u5230 USB \u4F9B\u7535\u3002"
            },
            mainsInputMissing: {
              title: "{{label}}\u8F93\u5165\u672A\u8FDE\u63A5",
              shortDescription: "\u5E26 {{label}} \u8F93\u5165\u7684\u7EC4\u4EF6\u672A\u8FDE\u63A5\u5230\u5339\u914D\u7684\u7F51\u7EDC\u3002",
              description: "{{component}} \u5177\u6709 {{label}} \u8F93\u5165\uFF0C\u4F46\u81F3\u5C11\u4E00\u4E2A\u672A\u8FDE\u63A5\u5230\u5339\u914D\u7684 {{label}} \u7F51\u7EDC\u3002",
              recommendation: "\u5C06\u8BE5\u7EC4\u4EF6\u7684\u6BCF\u4E2A {{label}} \u8F93\u5165\u8FDE\u63A5\u5230\u5339\u914D\u7684 {{label}} \u7F51\u7EDC\u3002"
            },
            unusedRequiredFunctionalGroup: {
              title: "\u5DF2\u4F7F\u7528\u7684\u529F\u80FD\u7EC4\u4E0D\u5B8C\u6574",
              shortDescription: "LED \u8F93\u5165\u7EC4\u53EA\u8FDE\u63A5\u4E86\u4E00\u90E8\u5206\u3002",
              description: "{{component}} \u5DF2\u4F7F\u7528\u6570\u636E\u8F93\u5165\uFF0C\u4F46\u8BE5\u7EC4\u7F3A\u5C11\u4F9B\u7535\u6216 GND\u3002",
              recommendation: "\u4E3A LED \u8F93\u5165\u7EC4\u8FDE\u63A5\u6570\u636E\u3001\u4F9B\u7535\u548C GND\u3002"
            },
            controlledOutputWithoutControlInput: {
              title: "\u53D7\u63A7\u8F93\u51FA\u6CA1\u6709\u63A7\u5236\u4FE1\u53F7",
              shortDescription: "\u5DF2\u4F7F\u7528\u7684\u53EF\u63A7\u8F93\u51FA\u6CA1\u6709\u6570\u5B57\u63A7\u5236\u8F93\u5165\u3002",
              description: "{{component}} \u4F7F\u7528\u4E86 {{output}}\uFF0C\u4F46\u76F8\u5173\u63A7\u5236\u8F93\u5165 {{control}} \u672A\u8FDE\u63A5\u5230\u6570\u5B57\u7F51\u7EDC\u3002",
              recommendation: "\u5C06\u63A7\u5236\u8F93\u5165\u8FDE\u63A5\u5230\u5408\u9002\u7684\u6570\u5B57\u8F93\u51FA\uFF1B\u5982\u679C\u672A\u4F7F\u7528\u8BE5\u5F00\u5173\u8F93\u51FA\uFF0C\u5219\u65AD\u5F00\u5B83\u3002"
            },
            analogLedColorChannelUnconnected: {
              title: "\u989C\u8272\u901A\u9053\u672A\u8FDE\u63A5",
              shortDescription: "\u6A21\u62DF LED \u706F\u5E26\u7684\u4E00\u4E2A\u989C\u8272\u65E0\u6CD5\u63A7\u5236\u3002",
              description: "{{component}} \u6CA1\u6709\u8FDE\u63A5 {{color}} \u901A\u9053\u3002\u76F8\u5173\u5F15\u811A\uFF1A{{handles}}\u3002",
              recommendation: "\u5982\u679C\u9700\u8981\u63A7\u5236\u8BE5\u989C\u8272\uFF0C\u8BF7\u5C06\u81F3\u5C11\u4E00\u4E2A {{color}} \u7AEF\u5B50\u8FDE\u63A5\u5230\u5408\u9002\u7684 PWM \u8F93\u51FA\u3002"
            },
            analogLedColorChannelMultiplePwmSignals: {
              title: "\u989C\u8272\u901A\u9053\u8FDE\u63A5\u5230\u591A\u4E2A PWM \u4FE1\u53F7",
              shortDescription: "\u6A21\u62DF LED \u706F\u5E26\u7684\u4E00\u4E2A\u989C\u8272\u8FDE\u63A5\u5230\u4E86\u4E0D\u540C\u7684 PWM \u8F93\u51FA\u3002",
              description: "{{component}} \u7684 {{color}} \u901A\u9053\u8FDE\u63A5\u5230\u4E86\u591A\u4E2A PWM \u4FE1\u53F7\uFF1A{{signals}}\u3002\u76F8\u5173\u5F15\u811A\uFF1A{{handles}}\u3002",
              recommendation: "\u540C\u4E00\u989C\u8272\u901A\u9053\u7684\u6240\u6709\u7AEF\u5B50\u5E94\u8FDE\u63A5\u5230\u540C\u4E00\u4E2A PWM \u4FE1\u53F7\u3002\u5982\u9700\u66F4\u9AD8\u529F\u7387\uFF0C\u8BF7\u5C06\u6A21\u62DF\u706F\u5E26\u62C6\u5206\u4E3A\u72EC\u7ACB\u706F\u5E26\u6216\u9694\u79BB\u5206\u6BB5\u3002"
            },
            componentHasOnlyOneTerminalConnected: {
              title: "\u4EC5\u8FDE\u63A5\u4E86\u4E00\u4E2A\u7AEF\u5B50",
              shortDescription: "\u53CC\u7AEF\u5B50\u7EC4\u4EF6\u53EA\u6709\u4E00\u4E2A\u5F15\u811A\u5DF2\u8FDE\u63A5\u3002",
              description: "{{component}} \u53EA\u5728 {{handle}} \u5904\u8FDE\u63A5\u3002",
              recommendation: "\u8FDE\u63A5\u4E24\u4E2A\u7AEF\u5B50\uFF0C\u6216\u79FB\u9664\u672A\u4F7F\u7528\u7684\u7EC4\u4EF6\u3002"
            },
            capacitorPolarityMismatch: {
              title: "\u7535\u5BB9\u6781\u6027\u9519\u8BEF",
              shortDescription: "\u6709\u6781\u6027\u7535\u5BB9\u53EF\u80FD\u63A5\u53CD\u3002",
              description: "{{component}} \u7684\u6B63\u6781\u63A5\u5230\u4E86 GND\uFF0C\u6216\u8D1F\u6781\u63A5\u5230\u4E86\u4F9B\u7535\u3002",
              recommendation: "\u5C06\u6B63\u6781\u8FDE\u63A5\u5230\u6B63\u4F9B\u7535\uFF0C\u5C06\u8D1F\u6781\u8FDE\u63A5\u5230 GND\u3002"
            },
            mainsConnectorIncomplete: {
              title: "\u5E02\u7535\u8FDE\u63A5\u4E0D\u5B8C\u6574",
              shortDescription: "\u5E02\u7535\u7EC4\u4EF6\u53EA\u8FDE\u63A5\u4E86 L \u6216\u53EA\u8FDE\u63A5\u4E86 N\u3002",
              description: "{{component}} \u7684 L/N \u8FDE\u63A5\u4E0D\u5B8C\u6574\u3002",
              recommendation: "\u6B63\u786E\u8FDE\u63A5 L \u548C N\uFF0C\u6216\u5B8C\u5168\u65AD\u5F00\u5E02\u7535\u8FDE\u63A5\u3002"
            },
            protectiveEarthMissingForMetalOrMainsDevice: {
              title: "\u7F3A\u5C11\u4FDD\u62A4\u63A5\u5730",
              shortDescription: "\u5E26 PE \u7684\u5E02\u7535\u7EC4\u4EF6\u7F3A\u5C11\u4FDD\u62A4\u63A5\u5730\u3002",
              description: "{{component}} \u4F7F\u7528\u5E02\u7535\u7535\u538B\uFF0C\u4F46 PE \u672A\u6B63\u786E\u8FDE\u63A5\u3002",
              recommendation: "\u5C06 PE \u8FDE\u63A5\u5230\u4FDD\u62A4\u63A5\u5730\u7F51\u7EDC\u3002"
            },
            supplyInputOnlyInternallyPowered: {
              title: "\u4F9B\u7535\u4EC5\u901A\u8FC7\u5185\u90E8\u8F6C\u63A5",
              shortDescription: "\u7EC4\u4EF6\u770B\u8D77\u6765\u53EA\u901A\u8FC7\u5185\u90E8\u4F9B\u7535\u5F15\u811A\u8FDE\u63A5\u3002",
              description: "{{component}} \u5177\u6709\u4F9B\u7535\u8F93\u5165\uFF0C\u4F46\u65E0\u6CD5\u5230\u8FBE\u5916\u90E8\u7535\u538B\u6E90\u3002",
              recommendation: "\u5C06\u4F9B\u7535\u8FDE\u63A5\u5230\u5916\u90E8\u7535\u6E90\u3002"
            },
            fuseCurrentMissingOrUnderspecified: {
              title: "\u7F3A\u5C11\u4FDD\u9669\u4E1D\u989D\u5B9A\u503C",
              shortDescription: "\u4FDD\u9669\u4E1D\u6CA1\u6709\u53EF\u8BC6\u522B\u7684\u989D\u5B9A\u7535\u6D41\u3002",
              description: "{{component}} \u5305\u542B\u4E00\u4E2A\u65E0\u6CD5\u8BC4\u4F30\u989D\u5B9A\u7535\u6D41\u7684\u4FDD\u9669\u4E1D\u3002",
              recommendation: "\u8BBE\u7F6E\u6216\u68C0\u67E5\u4FDD\u9669\u4E1D\u989D\u5B9A\u503C\u3002"
            },
            isolatedComponent: {
              title: "\u7EC4\u4EF6\u5904\u4E8E\u5B64\u7ACB\u72B6\u6001",
              shortDescription: "\u6280\u672F\u7EC4\u4EF6\u6CA1\u6709\u8FDE\u63A5\u4EFB\u4F55\u5BFC\u7EBF\u3002",
              description: "{{component}} \u5728\u56FE\u7EB8\u4E2D\u672A\u63A5\u7EBF\u3002",
              recommendation: "\u4E3A\u8BE5\u7EC4\u4EF6\u63A5\u7EBF\uFF1B\u5982\u679C\u4E0D\u9700\u8981\uFF0C\u5219\u79FB\u9664\u5B83\u3002"
            },
            componentDefinitionIncompleteForChecks: {
              title: "\u7EC4\u4EF6\u5B9A\u4E49\u4E0D\u5B8C\u6574",
              shortDescription: "\u67D0\u4E2A\u5F15\u811A\u7F3A\u5C11\u7528\u4E8E\u68C0\u67E5\u7684\u5143\u6570\u636E\u3002",
              description: "{{component}} \u7684 {{handle}} \u5F15\u811A\u7F3A\u5C11\u68C0\u67E5\u6240\u9700\u7684\u4FE1\u606F\u3002",
              recommendation: "\u66F4\u65B0\u7EC4\u4EF6\u6A21\u677F\uFF0C\u6216\u8865\u5145\u8BE5\u5F15\u811A\u7684\u68C0\u67E5\u5143\u6570\u636E\u3002"
            },
            ambiguousMultiFunctionHandle: {
              title: "\u591A\u529F\u80FD\u5F15\u811A\u529F\u80FD\u4E0D\u660E\u786E",
              shortDescription: "\u67D0\u4E2A\u591A\u529F\u80FD\u5F15\u811A\u65E0\u6CD5\u660E\u786E\u5F52\u7C7B\u3002",
              description: "{{handle}} \u5177\u6709\u8FD9\u4E9B\u529F\u80FD\uFF1A{{functions}}\u3002",
              recommendation: "\u68C0\u67E5\u8FDE\u63A5\uFF0C\u6216\u9009\u62E9\u66F4\u660E\u786E\u7684\u5F15\u811A\u529F\u80FD\u3002"
            },
            customComponentUsed: {
              title: "\u4F7F\u7528\u4E86\u81EA\u5B9A\u4E49\u7EC4\u4EF6",
              shortDescription: "\u56FE\u8868\u4E2D\u4F7F\u7528\u4E86\u81F3\u5C11\u4E00\u4E2A\u81EA\u5B9A\u4E49\u7EC4\u4EF6\u3002",
              description: "\u56FE\u8868\u4E2D\u4F7F\u7528\u4E86\u81EA\u5B9A\u4E49\u7EC4\u4EF6 {{component}}\u3002\u5982\u679C\u8BE5\u7EC4\u4EF6\u5B9A\u4E49\u4E0D\u6B63\u786E\u6216\u4E0D\u5B8C\u6574\uFF0C\u53EF\u80FD\u4F1A\u5F71\u54CD\u68C0\u67E5\u7ED3\u679C\u3002",
              recommendation: "\u8BF7\u5C3D\u91CF\u4F7F\u7528\u5185\u7F6E\u7EC4\u4EF6\u3002"
            },
            sn74Ahct125nUsedChannelInputMissing: {
              title: "SN74AHCT125N \u901A\u9053\u8F93\u5165\u672A\u88AB\u9A71\u52A8",
              shortDescription: "\u5DF2\u4F7F\u7528\u7684\u7F13\u51B2\u5668\u8F93\u51FA\u5B58\u5728\u672A\u8FDE\u63A5\u5230\u6570\u5B57\u8F93\u51FA\u6E90\u7684\u8F93\u5165\uFF0C\u6216 /OE \u5F15\u811A\u65E2\u672A\u7531\u6570\u5B57\u4FE1\u53F7\u9A71\u52A8\u4E5F\u672A\u63A5\u5230 GND\u3002",
              description: "{{component}} \u901A\u9053 {{channel}} \u901A\u8FC7 {{output}} \u9A71\u52A8\u6570\u5B57\u8F93\u5165\uFF0C\u4F46\u8FD9\u4E9B\u76F8\u5173\u5F15\u811A\u8FDE\u63A5\u4E0D\u6B63\u786E\uFF1A{{handles}}\u3002A \u5FC5\u987B\u8FDE\u63A5\u5230\u5305\u542B dig_out \u7684\u7F51\u7EDC\uFF1B/OE \u53EF\u4EE5\u8FDE\u63A5\u5230\u5305\u542B dig_out \u6216 GND \u7684\u7F51\u7EDC\u3002",
              recommendation: "\u5C06\u76F8\u5173 A \u5F15\u811A\u8FDE\u63A5\u5230\u5408\u9002\u7684\u6570\u5B57\u8F93\u51FA\uFF0C\u5E76\u5C06 /OE \u5F15\u811A\u8FDE\u63A5\u5230\u6570\u5B57\u8F93\u51FA\u6216 GND\uFF0C\u6216\u5C06\u672A\u4F7F\u7528\u7684 Y \u8F93\u51FA\u4E0E\u6570\u5B57\u8F93\u5165\u65AD\u5F00\u3002"
            },
            sn74Ahct125nDirectLedOutputMissingSeriesResistor: {
              title: "SN74AHCT125N \u8F93\u51FA\u76F4\u63A5\u8FDE\u63A5\u5230 LED \u8F93\u5165",
              shortDescription: "SN74AHCT125N \u8F93\u51FA\u76F4\u63A5\u8FDE\u63A5\u5230 LED \u6570\u636E\u6216\u65F6\u949F\u8F93\u5165\u3002",
              description: "{{output}} \u76F4\u63A5\u8FDE\u63A5\u5230 {{led}} \u7684 {{input}}\u3002\u8BE5\u4FE1\u53F7\u8DEF\u5F84\u901A\u5E38\u5E94\u5305\u542B\u7EA6 68 \u6B27\u59C6\u7684\u4E32\u8054\u7535\u963B\u3002",
              recommendation: "\u5728 SN74AHCT125N \u8F93\u51FA\u548C LED \u6570\u636E/\u65F6\u949F\u8F93\u5165\u4E4B\u95F4\u653E\u7F6E\u7EA6 68 \u6B27\u59C6\u7684\u7535\u963B\u3002"
            },
            digitalLedSignalGroupGroundMissing: {
              title: "\u6570\u5B57 LED \u8F93\u5165\u7EC4\u7F3A\u5C11 GND",
              shortDescription: "\u6570\u636E\u6216\u65F6\u949F\u8F93\u5165\u5DF2\u8FDE\u63A5\uFF0C\u4F46\u540C\u4E00 LED \u8F93\u5165\u7EC4\u7684 GND \u672A\u8FDE\u63A5\u3002",
              description: "{{component}} \u5728 {{group}} \u7EC4\u4E2D\u6709\u5DF2\u8FDE\u63A5\u7684\u6570\u5B57\u4FE1\u53F7\u8F93\u5165\uFF08{{signals}}\uFF09\uFF0C\u4F46\u540C\u4E00\u7EC4\u4E2D\u6CA1\u6709 GND \u8FDE\u63A5\u3002",
              recommendation: "\u5C06\u540C\u4E00 LED \u706F\u5E26\u7EC4\uFF08_start\u3001_end \u6216 _middle_N\uFF09\u7684 GND \u5F15\u811A\u8FDE\u63A5\u5230\u516C\u5171\u63A5\u5730\u7F51\u7EDC\u3002"
            }
          }
        }
      }
    },
    simulation: {
      title: "\u7535\u6D41\u6A21\u62DF",
      inDevelopmentTitle: "\u6A21\u62DF\u529F\u80FD\u4ECD\u5728\u5F00\u53D1\u4E2D",
      comingSoon: "\u7535\u6E90\u5206\u914D\u6A21\u62DF\u5C06\u5728\u672A\u6765\u5B9E\u73B0\u3002\u656C\u8BF7\u671F\u5F85\uFF01",
      settings: "\u8BBE\u7F6E",
      brightness: "\u4EAE\u5EA6\uFF1A{{value}}%",
      buttonRun: "\u5F00\u59CB\u6A21\u62DF",
      buttonDelete: "\u5220\u9664\u7ED3\u679C",
      betaNoticeTitle: "Beta \u7248\u672C",
      betaNoticeDescription: "\u4EFF\u771F\u529F\u80FD\u4ECD\u5728\u5F00\u53D1\u4E2D\u3002\u7ED3\u679C\u53EF\u4EE5\u5E2E\u52A9\u5224\u65AD\u5E03\u7EBF\u662F\u5426\u5408\u7406\uFF0C\u4F46\u4E0D\u80FD\u66FF\u4EE3\u5BF9\u771F\u5B9E\u8BBE\u5907\u7684\u6D4B\u91CF\u3002",
      infoButton: "\u4EFF\u771F\u5185\u5BB9",
      infoModalTitle: "\u4EFF\u771F\u4F1A\u8BA1\u7B97\u4EC0\u4E48",
      infoModalIntro: "\u4EFF\u771F\u4F1A\u4F30\u7B97\u5F53\u524D\u56FE\u7EB8\u4E2D\u7535\u538B\u548C\u7535\u6D41\u7684\u5206\u5E03\u60C5\u51B5\u3002",
      infoModalItems: {
        power: "\u5B83\u4F1A\u4F7F\u7528\u56FE\u7EB8\u4E2D\u7684\u7535\u6E90\u3001DC/DC \u8F6C\u6362\u5668\u548C\u8D1F\u8F7D\u3002",
        wires: "\u5B83\u4F1A\u8003\u8651\u5BFC\u7EBF\u957F\u5EA6\u548C\u622A\u9762\u79EF\uFF0C\u4ECE\u800C\u663E\u793A\u53EF\u80FD\u7684\u538B\u964D\u3002",
        leds: "\u5BF9\u4E8E LED \u706F\u5E26\uFF0C\u4F1A\u8BC4\u4F30\u4EAE\u5EA6\u3001\u989C\u8272\u6A21\u5F0F\u4EE5\u53CA\u706F\u5E26\u4E0A\u7684\u7535\u538B\u53D8\u5316\u3002",
        protection: "\u5B83\u4F1A\u63D0\u793A\u7535\u6D41\u8FC7\u9AD8\u3001\u7535\u538B\u8FC7\u4F4E\u6216\u4FDD\u9669\u4E1D\u8FC7\u8F7D\u7B49\u53EF\u7591\u4F4D\u7F6E\u3002",
        limits: "\u5B83\u6A21\u62DF\u7684\u662F\u76F4\u6D41\u9759\u6001\u72B6\u6001\uFF0C\u4E0D\u6A21\u62DF\u6570\u636E\u534F\u8BAE\u3001\u4FE1\u53F7\u6CE2\u5F62\u3001\u4E0A\u7535\u6D6A\u6D8C\u6216\u53D1\u70ED\u3002"
      },
      infoModalCaution: {
        label: "\u6CE8\u610F\uFF01",
        text: "\u8FD9\u91CC\u6A21\u62DF\u7684\u662F\u5178\u578B\u7EC4\u4EF6\u3002\u5C24\u5176\u662F\u7535\u6E90\u548C LED \u706F\u5E26\uFF0C\u5E02\u9762\u4E0A\u6709\u8BB8\u591A\u4E0D\u540C\u7248\u672C\uFF0C\u5B83\u4EEC\u7684\u884C\u4E3A\u53EF\u80FD\u660E\u663E\u4E0D\u540C\u3002\u56E0\u6B64\uFF0C\u771F\u5B9E\u642D\u5EFA\u4E2D\u7684\u6570\u503C\u603B\u4F1A\u6216\u591A\u6216\u5C11\u4E0D\u540C\u4E8E\u8FD9\u91CC\u7684\u4EFF\u771F\u7ED3\u679C\u3002\u4E0D\u8FC7\uFF0C\u8FD9\u4E2A\u4EFF\u771F\u4ECD\u7136\u53EF\u4EE5\u4E3A\u4F60\u7684\u8BBE\u8BA1\u63D0\u4F9B\u5F88\u597D\u7684\u53C2\u8003\u3002"
      },
      infoModalModelDetails: {
        title: "\u6A21\u578B\u5982\u4F55\u88AB\u7B80\u5316",
        leds: {
          title: "LED \u706F\u5E26\uFF1A",
          description: "\u6570\u5B57 LED \u706F\u5E26\u4F1A\u88AB\u5206\u6210\u8F83\u5C0F\u7684\u533A\u6BB5\u3002\u4EFF\u771F\u4F1A\u6839\u636E\u4EAE\u5EA6\u3001\u989C\u8272\u6A21\u5F0F\u548C\u5C40\u90E8\u7535\u538B\u4F30\u7B97\u6BCF\u4E2A\u533A\u6BB5\u7684\u7535\u6D41\u3002\u706F\u5E26\u4E2D\u7684\u94DC\u7B94\u8D70\u7EBF\u4F1A\u88AB\u5EFA\u6A21\u4E3A\u7535\u963B\uFF0C\u56E0\u6B64\u53EF\u4EE5\u770B\u5230\u6CBF\u706F\u5E26\u4EA7\u751F\u7684\u7535\u538B\u4E0B\u964D\u3002"
        },
        powerSources: {
          title: "\u7535\u538B\u6E90\uFF1A",
          description: "\u7535\u6E90\u4F1A\u88AB\u770B\u4F5C\u5E26\u7535\u6D41\u9650\u5236\u7684\u7A33\u538B\u76F4\u6D41\u7535\u538B\u6E90\u3002\u5728\u7535\u6D41\u9650\u5236\u4EE5\u5185\uFF0C\u5B83\u4EEC\u8FD1\u4F3C\u4FDD\u6301\u8F93\u51FA\u7535\u538B\u6052\u5B9A\u3002\u8FC7\u8F7D\u65F6\u4F1A\u5EFA\u6A21\u4E3A\u8F93\u51FA\u7535\u538B\u4E0B\u964D\uFF0C\u800C\u4E0D\u662F\u7CBE\u786E\u590D\u73B0\u6BCF\u4E00\u79CD\u771F\u5B9E\u7535\u6E90\u7684\u4FDD\u62A4\u884C\u4E3A\u3002"
        },
        dcdc: {
          title: "DC/DC \u8F6C\u6362\u5668\uFF1A",
          description: "DC/DC \u8F6C\u6362\u5668\u4F1A\u88AB\u770B\u4F5C\u628A\u8F93\u5165\u7535\u538B\u8F6C\u6362\u4E3A\u7A33\u5B9A\u8F93\u51FA\u7535\u538B\u7684\u7EC4\u4EF6\u3002\u4EFF\u771F\u4F1A\u8003\u8651\u8F93\u51FA\u7535\u6D41\u9650\u5236\u548C\u6709\u9650\u7684\u8F93\u5165\u529F\u7387\u3002\u6548\u7387\u3001\u6E29\u5EA6\u5F71\u54CD\u4EE5\u53CA\u5FEB\u901F\u8C03\u8282\u8FC7\u7A0B\u4F1A\u88AB\u7B80\u5316\u3002"
        },
        wires: {
          title: "\u5BFC\u7EBF\uFF1A",
          description: "\u5BFC\u7EBF\u4F1A\u6309\u6B27\u59C6\u7535\u963B\u8BA1\u7B97\u3002\u5BFC\u7EBF\u8D8A\u957F\u3001\u622A\u9762\u79EF\u8D8A\u5C0F\uFF0C\u7535\u963B\u5C31\u8D8A\u5927\u3002\u7535\u6D41\u6D41\u8FC7\u8FD9\u4E2A\u7535\u963B\u65F6\u4F1A\u4EA7\u751F\u538B\u964D\uFF0C\u5E76\u663E\u793A\u5728\u56FE\u7EB8\u4E2D\u3002"
        }
      },
      infoModalNote: "\u8BF7\u628A\u4EFF\u771F\u4F5C\u4E3A\u8BBE\u8BA1\u5408\u7406\u6027\u7684\u68C0\u67E5\u3002\u6D89\u53CA\u5B89\u5168\u6216\u6700\u7EC8\u5B89\u88C5\u7684\u8BBE\u5907\u4ECD\u7136\u9700\u8981\u5B9E\u9645\u6D4B\u91CF\u5E76\u6309\u89C4\u8303\u68C0\u67E5\u3002",
      displayMode: {
        label: "\u7ED3\u679C\u663E\u793A",
        default: "\u9ED8\u8BA4",
        extended: "\u6269\u5C55",
        defaultDescription: "\u663E\u793A\u76F8\u5173\u7535\u6D41\u3001\u4F9B\u7535\u8F93\u51FA\u3001USB \u4F9B\u7535\u7535\u538B\u548C LED \u7535\u538B\u3002",
        extendedDescription: "\u663E\u793A\u6240\u6709\u53EF\u7528\u7684\u6A21\u62DF\u6807\u7B7E\u3002"
      },
      notRun: "\u5C1A\u672A\u8FD0\u884C\u6A21\u62DF\u3002",
      running: "\u6B63\u5728\u8FD0\u884C\u6A21\u62DF...",
      invalidated: "\u56FE\u7EB8\u5DF2\u66F4\u6539\uFF0C\u6A21\u62DF\u7ED3\u679C\u5DF2\u79FB\u9664\u3002",
      blockedTitle: "\u6A21\u62DF\u672A\u542F\u52A8",
      blockedDescription: "\u8BF7\u5148\u8FD0\u884C\u5E03\u7EBF\u56FE\u68C0\u67E5\u4E14\u65E0\u9519\u8BEF\uFF0C\u7136\u540E\u518D\u542F\u52A8\u6A21\u62DF\u3002",
      diagramCheckDebugBypass: "\u8C03\u8BD5\u6A21\u5F0F\uFF1A\u6A21\u62DF\u65E0\u9700\u5E03\u7EBF\u56FE\u68C0\u67E5\u5373\u53EF\u542F\u52A8\u3002",
      diagramCheckSettingsBypass: "\u5DF2\u542F\u7528\u9AD8\u7EA7\u8BBE\u7F6E\uFF1A\u5373\u4F7F\u5E03\u7EBF\u56FE\u68C0\u67E5\u5B58\u5728\u9519\u8BEF\uFF0C\u4E5F\u4F1A\u542F\u52A8\u6A21\u62DF\u3002",
      diagramCheckGate: {
        "not-checked": {
          title: "\u9700\u8981\u8FD0\u884C\u5E03\u7EBF\u56FE\u68C0\u67E5",
          description: "\u8BF7\u5728\u542F\u52A8\u6A21\u62DF\u4E4B\u524D\u8FD0\u884C\u5E03\u7EBF\u56FE\u68C0\u67E5\u3002"
        },
        stale: {
          title: "\u5E03\u7EBF\u56FE\u68C0\u67E5\u5DF2\u8FC7\u65F6",
          description: "\u4E0A\u6B21\u68C0\u67E5\u540E\u56FE\u7EB8\u5DF2\u66F4\u6539\u3002\u8BF7\u91CD\u65B0\u8FD0\u884C\u5E03\u7EBF\u56FE\u68C0\u67E5\u3002"
        },
        "has-errors": {
          title: "\u5E03\u7EBF\u56FE\u68C0\u67E5\u6709 {{count}} \u4E2A\u9519\u8BEF",
          description: "\u8BF7\u5148\u4FEE\u590D\u5E03\u7EBF\u56FE\u68C0\u67E5\u9519\u8BEF\uFF0C\u7136\u540E\u518D\u542F\u52A8\u6A21\u62DF\u3002\u8B66\u544A\u4E0D\u4F1A\u963B\u6B62\u6A21\u62DF\u3002"
        }
      },
      modelReadyTitle: "\u6A21\u62DF\u6A21\u578B\u5DF2\u521B\u5EFA",
      modelReadyDescription: "{{components}} \u4E2A\u5DF2\u6A21\u62DF\u7EC4\u4EF6\uFF0C{{wires}} \u6761\u5DF2\u6A21\u62DF\u5BFC\u7EBF\u3002",
      failedTitle: "\u6A21\u62DF\u5931\u8D25",
      failedDescription: "\u65E0\u6CD5\u521B\u5EFA\u6A21\u62DF\u6A21\u578B\u3002\u8BF7\u68C0\u67E5\u4E0B\u9762\u7684\u6D88\u606F\u3002",
      workerFailedTitle: "\u6A21\u62DF\u5DE5\u4F5C\u7EBF\u7A0B\u5931\u8D25",
      noIssues: "\u6CA1\u6709\u6A21\u62DF\u6D88\u606F\u3002",
      issueCount: "{{count}} \u6761\u6A21\u62DF\u6D88\u606F",
      affectedElements: "\u53D7\u5F71\u54CD\u7684\u5143\u7D20",
      targetPin: "{{component}} - {{pin}}",
      targetWire: "\u5BFC\u7EBF\uFF1A{{source}} -> {{target}}",
      targetComponent: "{{component}}",
      ledVoltagePlot: {
        title: "LED \u706F\u5E26\u7535\u538B\u56FE",
        openButton: "\u663E\u793A LED \u7535\u538B\u56FE",
        closeButton: "\u5173\u95ED",
        modalTitle: "LED \u7535\u538B\u968F\u957F\u5EA6\u53D8\u5316\uFF1A{{component}}",
        xAxis: "\u6CBF\u706F\u5E26\u957F\u5EA6 (m)",
        yAxis: "VLED (V)",
        ledCounts: "\u903B\u8F91 LED\uFF1A{{logical}} \xB7 \u7269\u7406 LED\uFF1A{{physical}}",
        minVoltage: "\u6700\u5C0F\u503C {{voltage}} V\uFF0C\u4F4D\u7F6E {{distance}} m",
        pointTooltip: "{{distance}} m\uFF1A{{voltage}} V\uFF0C\u533A\u6BB5 {{section}}\uFF0CLED {{index}}"
      },
      issues: {
        dcdcInputPowerAmbiguous: {
          title: "DCDC \u8F93\u5165\u529F\u7387\u9650\u5236\u4E0D\u660E\u786E",
          description: "\u8BE5 DCDC \u8F93\u5165\u53EF\u4EE5\u88AB\u52A8\u5230\u8FBE\u591A\u4E2A\u8F93\u5165\u7535\u538B\u6E90\u3002\u7531\u4E8E\u672A\u5EFA\u6A21\u591A\u7535\u6E90\u4E4B\u95F4\u7684\u7535\u6D41\u5206\u914D\uFF0C\u56E0\u6B64\u672A\u8BA1\u7B97\u52A8\u6001\u8F93\u5165\u529F\u7387\u9650\u5236\u3002"
        },
        dcdcInputPowerLimited: {
          title: "DCDC \u8F93\u5165\u529F\u7387\u53D7\u9650",
          description: "DCDC \u8F93\u51FA\u7535\u6D41 {{current}} A \u8D85\u8FC7\u52A8\u6001\u8F93\u5165\u529F\u7387\u9650\u5236 {{limit}} A\u3002\u8F93\u51FA\u7535\u538B\u5DF2\u7531 DCDC \u8F93\u5165\u529F\u7387\u6A21\u578B\u964D\u4F4E\u3002"
        },
        currentLimit: {
          title: "\u7535\u6D41\u9650\u5236\u88AB\u8D85\u8FC7",
          description: "\u7535\u538B\u6E90\u7535\u6D41 {{current}} A \u8D85\u8FC7\u9650\u5236 {{limit}} A\u3002\u8F93\u51FA\u7535\u538B\u5DF2\u7531\u7535\u6E90\u8FC7\u8F7D\u6A21\u578B\u964D\u4F4E\u3002"
        },
        currentLimitReduced: {
          description: "\u964D\u4F4E\u8F93\u51FA\u7535\u538B\u524D\uFF0C\u7535\u6E90\u8D1F\u8F7D\u8D85\u8FC7\u9650\u5236 {{limit}} A\u3002\u964D\u538B\u540E\u7684\u6700\u7EC8\u7535\u6D41\u4E3A {{current}} A\u3002"
        },
        currentLimitExtreme: {
          title: "\u7535\u6D41\u9650\u5236\u8D85\u8FC7\u8FC7\u591A",
          description: "\u7535\u538B\u6E90\u7535\u6D41 {{current}} A \u8D85\u8FC7\u9650\u5236 {{limit}} A \u7684 150%\u3002\u6A21\u62DF\u5DF2\u505C\u6B62\u3002"
        },
        fuseCurrent: {
          title: "\u4FDD\u9669\u4E1D\u7535\u6D41\u8D85\u6807",
          description: "\u4FDD\u9669\u4E1D\u7535\u6D41 {{current}} A \u8D85\u8FC7\u989D\u5B9A\u7535\u6D41 {{limit}} A\u3002"
        },
        analogLedPwmInfo: {
          title: "\u6A21\u62DF LED \u4EE5\u5168\u4EAE\u5EA6\u4EFF\u771F",
          description: "\u6A21\u62DF LED \u706F\u5E26\u59CB\u7EC8\u4EE5 100% \u4EAE\u5EA6\uFF08\u5F00\u542F\u72B6\u6001\uFF09\u4EFF\u771F\u3002\u663E\u793A\u7684\u7535\u538B\u548C\u7535\u6D41\u4E3A\u5CF0\u503C\u3002\u5728\u4EAE\u5EA6 {{brightness}}% \u65F6\uFF0CPWM \u5360\u7A7A\u6BD4\u4E3A {{dutyCycle}}%\u3002\u5E73\u5747\u503C\uFF1AI_avg = I_on \xD7 {{factor}}\u3002"
        },
        pinVoltageLow: {
          title: "\u4F9B\u7535\u7535\u538B\u8FC7\u4F4E",
          description: "\u4F9B\u7535\u7535\u538B\u4E3A {{voltage}} V\uFF0C\u4F4E\u4E8E\u6700\u5C0F\u503C {{limit}} V\u3002"
        },
        pinVoltageHigh: {
          title: "\u4F9B\u7535\u7535\u538B\u8FC7\u9AD8",
          description: "\u4F9B\u7535\u7535\u538B\u4E3A {{voltage}} V\uFF0C\u9AD8\u4E8E\u6700\u5927\u503C {{limit}} V\u3002"
        },
        pinCurrentLimit: {
          title: "\u5F15\u811A\u7535\u6D41\u8D85\u8FC7\u9650\u5236",
          description: "\u5F15\u811A\u7535\u6D41 {{current}} A \u8D85\u8FC7\u6700\u5927\u503C {{limit}} A\u3002"
        },
        wireAmpacityExceeded: {
          title: "\u5BFC\u7EBF\u7535\u6D41\u8D85\u8FC7\u8F7D\u6D41\u80FD\u529B",
          description: "\u6A21\u62DF\u7535\u6D41 {{current}} A \u8D85\u8FC7 {{crosssection}} {{conductor}} \u7684\u5BFC\u7EBF\u8F7D\u6D41\u80FD\u529B {{limit}} A\u3002\u5BF9\u4E8E\u5E38\u89C1\u5BFC\u7EBF\u7C7B\u578B\uFF0C\u6B64\u622A\u9762\u79EF\u8FC7\u5C0F\u3002\u8BF7\u4F7F\u7528\u66F4\u8010\u9AD8\u6E29/\u66F4\u9AD8\u7535\u6D41\u7B49\u7EA7\u7684\u5BFC\u7EBF\uFF0C\u6216\u589E\u5927\u5BFC\u7EBF\u622A\u9762\u79EF\u3002"
        },
        wireAmpacityFullLoadRequired: {
          title: "\u5BFC\u7EBF\u8F7D\u6D41\u80FD\u529B\u9700\u8981\u6EE1\u8F7D\u6A21\u62DF",
          description: "\u53EA\u6709\u5728\u6EE1\u8F7D\u6A21\u62DF\u540E\uFF0C\u624D\u80FD\u53EF\u9760\u8BC4\u4F30\u5BFC\u7EBF\u8F7D\u6D41\u80FD\u529B\u3002",
          descriptionRgb: "\u5BF9\u4E8E RGB \u706F\u5E26\uFF0C\u53EA\u6709\u5728 100% \u4EAE\u5EA6\u5E76\u4F7F\u7528 RGB \u767D\u5149\u8FDB\u884C\u6A21\u62DF\u540E\uFF0C\u624D\u80FD\u53EF\u9760\u8BC4\u4F30\u5BFC\u7EBF\u8F7D\u6D41\u80FD\u529B\u3002\u5BF9\u4E8E\u7EAF RGB \u706F\u5E26\uFF0CSeparate + RGB white \u4E0E RGB \u767D\u5149\u7B49\u6548\uFF0C\u4E5F\u4F1A\u88AB\u63A5\u53D7\u3002",
          descriptionRgbw: "\u7531\u4E8E\u56FE\u4E2D\u5305\u542B RGBW \u706F\u5E26\uFF0C\u53EA\u6709\u5728 100% \u4EAE\u5EA6\u5E76\u4F7F\u7528 Separate + RGB white \u8FDB\u884C\u6EE1\u8F7D\u6A21\u62DF\u540E\uFF0C\u624D\u80FD\u53EF\u9760\u8BC4\u4F30\u5BFC\u7EBF\u8F7D\u6D41\u80FD\u529B\u3002"
        },
        ledStripSupplyVoltageLow: {
          title: "LED \u706F\u5E26\u4F9B\u7535\u7535\u538B\u8FC7\u4F4E",
          description: "\u5DF2\u8FDE\u63A5\u7684 LED \u706F\u5E26\u4F9B\u7535\u70B9\u5904 VLED \u4E3A {{voltage}} V\uFF0C\u4F4E\u4E8E\u6700\u5C0F\u503C {{limit}} V\u3002\u8BF7\u63D0\u9AD8\u7535\u6E90\u7535\u538B\uFF1B\u5982\u679C\u7535\u6E90\u6B63\u5728\u9650\u6D41\uFF0C\u8BF7\u63D0\u9AD8\u53EF\u7528\u529F\u7387\u3002"
        },
        ledStripVoltageDropHigh: {
          title: "LED \u706F\u5E26\u538B\u964D\u8FC7\u9AD8",
          description: "\u5DF2\u8FDE\u63A5\u7684\u4F9B\u7535\u70B9\u7535\u538B\u5728\u5141\u8BB8\u8303\u56F4\u5185\uFF0C\u4F46\u706F\u5E26\u957F\u5EA6\u4E0A\u7684\u6700\u4F4E VLED \u4E3A {{voltage}} V\uFF0C\u4F4E\u4E8E\u5173\u952E\u66F2\u7EBF\u503C {{limit}} V\u3002\u989C\u8272\u8FD8\u539F\u53EF\u80FD\u4F1A\u660E\u663E\u5931\u771F\u3002\u8BF7\u6CBF LED \u706F\u5E26\u589E\u52A0\u66F4\u591A\u6CE8\u5165\u4F9B\u7535\u70B9\u3002"
        },
        ledStripVoltageDropWarning: {
          title: "LED \u706F\u5E26\u538B\u964D\u8FC7\u9AD8",
          description: "\u5DF2\u8FDE\u63A5\u7684\u4F9B\u7535\u70B9\u7535\u538B\u5728\u5141\u8BB8\u8303\u56F4\u5185\uFF0C\u4F46\u706F\u5E26\u957F\u5EA6\u4E0A\u7684\u6700\u4F4E VLED \u4E3A {{voltage}} V\uFF0C\u4F4E\u4E8E\u8B66\u544A\u503C {{limit}} V\u3002\u989C\u8272\u8FD8\u539F\u53EF\u80FD\u4F1A\u8F7B\u5FAE\u5931\u771F\u3002\u8BF7\u6CBF LED \u706F\u5E26\u589E\u52A0\u66F4\u591A\u6CE8\u5165\u4F9B\u7535\u70B9\u3002"
        },
        ledStripVoltageLow: {
          title: "LED \u706F\u5E26\u7535\u538B\u8FC7\u4F4E",
          description: "LED \u706F\u5E26\u6700\u4F4E\u7535\u538B\u4E3A {{voltage}} V\uFF0C\u4F4E\u4E8E\u6700\u5C0F\u503C {{limit}} V\u3002"
        },
        ledStripVoltageHigh: {
          title: "LED \u706F\u5E26\u7535\u538B\u8FC7\u9AD8",
          description: "LED \u706F\u5E26\u6700\u9AD8\u7535\u538B\u4E3A {{voltage}} V\uFF0C\u9AD8\u4E8E\u6700\u5927\u503C {{limit}} V\u3002"
        },
        unpoweredSubnet: {
          title: "\u5DF2\u5FFD\u7565\u672A\u4F9B\u7535\u5B50\u7535\u8DEF",
          description: "\u4E00\u4E2A\u6709\u6548\u7684\u6A21\u62DF\u5B50\u7535\u8DEF\u65E0\u6CD5\u4ECE\u4EFB\u4F55\u7535\u538B\u6E90\u5230\u8FBE\uFF0C\u56E0\u6B64\u5DF2\u88AB\u5FFD\u7565\u3002"
        },
        missingSimdata: {
          title: "\u7EC4\u4EF6\u65E0\u4EFF\u771F\u6A21\u578B",
          description: "\u8BE5\u7EC4\u4EF6\u5DF2\u8FDE\u63A5\u5230\u6A21\u62DF\u4F9B\u7535\u3001GND \u6216 PWM \u7F51\u7EDC\uFF0C\u4F46\u672A\u5B9A\u4E49\u4EFF\u771F\u6570\u636E\u3002"
        },
        solverFailed: {
          title: "\u6A21\u62DF\u6C42\u89E3\u5668\u5931\u8D25",
          description: "\u6C42\u89E3\u5668\u8FD4\u56DE\u72B6\u6001 {{status}}\u3002"
        },
        solverNotConverged: {
          title: "\u6A21\u62DF\u6C42\u89E3\u5668\u672A\u6536\u655B",
          description: "\u7535\u538B\u76F8\u5173\u7684 LED \u7535\u6D41\u5728\u8FED\u4EE3\u9650\u5236\u5185\u672A\u6536\u655B\u3002"
        },
        customComponentUsed: {
          title: "\u4F7F\u7528\u4E86\u81EA\u5B9A\u4E49\u7EC4\u4EF6",
          description: "\u56FE\u8868\u4E2D\u4F7F\u7528\u4E86\u81F3\u5C11\u4E00\u4E2A\u81EA\u5B9A\u4E49\u7EC4\u4EF6\u3002\u5982\u679C\u8BE5\u7EC4\u4EF6\u5B9A\u4E49\u4E0D\u6B63\u786E\u6216\u4E0D\u5B8C\u6574\uFF0C\u53EF\u80FD\u4F1A\u5F71\u54CD\u4EFF\u771F\u7ED3\u679C\u3002",
          recommendation: "\u8BF7\u5C3D\u91CF\u4F7F\u7528\u5185\u7F6E\u7EC4\u4EF6\u3002"
        }
      },
      severity: {
        error: "\u9519\u8BEF",
        warning: "\u8B66\u544A",
        info: "\u4FE1\u606F"
      },
      colorModes: {
        rgbWhite: "RGB \u767D\u5149",
        separateWhite: "\u72EC\u7ACB\u767D\u5149",
        separateAndRgbWhite: "\u72EC\u7ACB + RGB \u767D\u5149",
        red: "\u7EA2\u8272",
        green: "\u7EFF\u8272",
        blue: "\u84DD\u8272"
      }
    },
    tools: {
      wireInstallationButton: "\u5BFC\u7EBF\u6577\u8BBE",
      wireInstallationDescription: "\u5BFC\u7EBF\u622A\u9762\u79EF\u68C0\u67E5\u7684\u8BBE\u7F6E\u3002",
      wireInstallationTitle: "\u5BFC\u7EBF\u6577\u8BBE",
      wireInstallationTypeLabel: "\u6577\u8BBE\u65B9\u5F0F",
      ambientTemperatureLabel: "\u73AF\u5883\u6E29\u5EA6",
      wireInstallationTypes: {
        surface: "\u8868\u9762\u6577\u8BBE",
        conduit: "\u7A7F\u7BA1\u6577\u8BBE",
        insulatedWall: "\u4FDD\u6E29\u5899\u5185"
      },
      title: "\u5DE5\u5177",
      rerouteAllButton: "\u91CD\u65B0\u5E03\u7EBF\u5168\u90E8\u5BFC\u7EBF",
      rerouteAllTooltip: "\u4F7F\u7528 Pathfinder \u987A\u5E8F\u91CD\u65B0\u5E03\u7EBF\u5168\u90E8\u5BFC\u7EBF",
      rerouteAllDisabledPF: "\u4EC5\u5728 Auto/PF \u8FDE\u63A5\u6A21\u5F0F\u4E0B\u53EF\u7528",
      rerouteAllDisabledEmpty: "\u56FE\u4E2D\u6CA1\u6709\u5BFC\u7EBF",
      rerouteAllDescription: "\u4F18\u5148\u5E03\u7EBF\u8DDD\u79BB\u8F83\u77ED\u7684\u7EC4\u4EF6\u5BF9\uFF0C\u5E76\u4FDD\u7559\u5BFC\u7EBF ID\u3001\u8FDE\u63A5\u548C\u5C5E\u6027\u3002",
      rerouteAllSuccess: "\u6240\u6709\u5BFC\u7EBF\u5DF2\u91CD\u65B0\u5E03\u7EBF\u3002",
      selectedComponent: "\u5DF2\u9009\u7EC4\u4EF6",
      editLocalComponent: "\u7F16\u8F91\u7EC4\u4EF6",
      copyAsLocalComponent: "\u590D\u5236\u4E3A\u672C\u5730\u7EC4\u4EF6",
      copiedAsLocal: "\u5DF2\u590D\u5236\u4E3A\u672C\u5730\u7EC4\u4EF6\u3002",
      copyAsLocalFailed: "\u590D\u5236\u5931\u8D25\u3002"
    },
    advancedSettings: {
      title: "\u9AD8\u7EA7\u8BBE\u7F6E",
      simulationSettingsButton: "\u6A21\u62DF\u8BBE\u7F6E",
      simulationSettingsDescription: "\u7535\u6C14\u6A21\u62DF\u542F\u52A8\u9009\u9879\u3002",
      simulationSettingsTitle: "\u6A21\u62DF\u8BBE\u7F6E",
      allowSimulationWithDiagramCheckErrorsLabel: "\u5373\u4F7F\u5E03\u7EBF\u56FE\u68C0\u67E5\u5B58\u5728\u9519\u8BEF\u4E5F\u542F\u52A8\u6A21\u62DF",
      allowSimulationWithDiagramCheckErrorsDescription: "\u4EC5\u5728\u4F60\u660E\u786E\u9700\u8981\u68C0\u67E5\u4ECD\u542B\u6709\u68C0\u67E5\u9519\u8BEF\u7684\u5E03\u7EBF\u56FE\u65F6\u4F7F\u7528\u3002\u8B66\u544A\u4E0D\u4F1A\u963B\u6B62\u6A21\u62DF\u3002",
      autosaveEnabledLabel: "\u5728\u672C\u5730\u81EA\u52A8\u4FDD\u5B58\u5E03\u7EBF\u56FE",
      autosaveEnabledDescription: "\u5728\u6B64\u6D4F\u89C8\u5668\u4E2D\u4FDD\u7559\u4E00\u4EFD\u6062\u590D\u526F\u672C\u3002\u5173\u95ED\u540E\u4F1A\u5220\u9664\u5F53\u524D\u81EA\u52A8\u4FDD\u5B58\u3002"
    },
    export: {
      title: "\u4FDD\u5B58 / \u5BFC\u51FA / \u793A\u4F8B",
      buttonSave: "\u4FDD\u5B58\u6A21\u578B",
      buttonSaveAs: "\u6A21\u578B\u53E6\u5B58\u4E3A...",
      buttonExportPNG: "\u5C06\u6A21\u578B\u5BFC\u51FA\u4E3A PNG \u6587\u4EF6",
      buttonExportJPEG: "\u5C06\u6A21\u578B\u5BFC\u51FA\u4E3A JPEG \u6587\u4EF6",
      buttonExportSVG: "\u5C06\u6A21\u578B\u5BFC\u51FA\u4E3A SVG \u6587\u4EF6",
      buttonOpen: "\u6253\u5F00\u6A21\u578B...",
      buttonShare: "\u751F\u6210\u6A21\u578B\u7684\u516C\u5F00\u94FE\u63A5",
      currentFile: "\u5F53\u524D\u6587\u4EF6\uFF1A{{name}}",
      saveAsModalTitle: "\u6A21\u578B\u53E6\u5B58\u4E3A",
      saveAsModalOk: "\u4FDD\u5B58",
      dividerExport: "\u5BFC\u51FA",
      dividerSaveOpen: "\u4FDD\u5B58 / \u6253\u5F00",
      dividerShare: "\u5206\u4EAB",
      dividerExamples: "\u52A0\u8F7D\u793A\u4F8B",
      share: {
        modalTitle: "\u5206\u4EAB\u6A21\u578B - \u751F\u6210\u94FE\u63A5",
        modalLinkText: "\u94FE\u63A5\uFF1A",
        modalLinkBeingGenerated: "... \u6B63\u5728\u751F\u6210 ... \u8BF7\u7A0D\u5019 ...",
        modalButtonOK: "\u786E\u5B9A",
        modalButtonClose: "\u5173\u95ED",
        modalButtonCancel: "\u53D6\u6D88",
        modalAttentionText: '\u5F53\u60A8\u70B9\u51FB"\u786E\u5B9A"\u65F6\uFF0C\u60A8\u7684\u6A21\u578B\u4EE5\u53CA\u6240\u6709\u8F93\u5165\u7684\u6570\u636E\u5C06\u88AB\u4F20\u8F93\u5230\u516C\u5171\u670D\u52A1\u5668\uFF08https://github.com\uFF09\u5E76\u4FDD\u5B58\u5728\u90A3\u91CC\u3002\u4E3A\u6B64\uFF0C\u60A8\u7684\u6A21\u578B\u6570\u636E\u548C IP \u5730\u5740\u4E5F\u5C06\u88AB\u4F20\u8F93\u5230 https://wled-api.myhome-control.de/\u3002\u7136\u540E\u60A8\u5C06\u770B\u5230\u4E00\u4E2A\u94FE\u63A5\uFF0C\u53EF\u7528\u4E8E\u4E0E\u4ED6\u4EBA\u5206\u4EAB\u6A21\u578B\u3002',
        modalLinkError: "\u53D1\u751F\u9519\u8BEF\uFF01\u5982\u6709\u5FC5\u8981\uFF0C\u8BF7\u91CD\u8BD5\u3002",
        tooltipCopyLink: "\u590D\u5236\u94FE\u63A5\u5230\u526A\u8D34\u677F",
        messageLinkCopied: "\u5DF2\u590D\u5236\u5230\u526A\u8D34\u677F\uFF01"
      },
      selectExample: "\u9009\u62E9\u793A\u4F8B ..."
    }
  },
  footRow: {
    legalNotice: {
      title: "\u6CD5\u5F8B\u58F0\u660E",
      responsible: "\u8D1F\u8D23\u4EBA\uFF1AWladislaw Waag",
      address: "\u5730\u5740\uFF1AWasserburger Landstr. 29, 81825 Munich, Germany",
      contact: "\u8054\u7CFB\u65B9\u5F0F\uFF1A+49 (0) 176 47 11 5206, info@myhome-control.de",
      disputeText: "",
      disputeSettlmentText: "\u6D88\u8D39\u8005\u4E89\u8BAE\u89E3\u51B3 / \u901A\u7528\u4EF2\u88C1\u59D4\u5458\u4F1A\uFF1A\u6211\u4EEC\u65E2\u4E0D\u613F\u610F\u4E5F\u6CA1\u6709\u4E49\u52A1\u53C2\u4E0E\u6D88\u8D39\u8005\u4EF2\u88C1\u59D4\u5458\u4F1A\u9762\u524D\u7684\u4E89\u8BAE\u89E3\u51B3\u7A0B\u5E8F\u3002"
    },
    dataPrivacy: {
      title: "\u6570\u636E\u9690\u79C1",
      text1: "\u6B64\u9875\u9762\u4F5C\u4E3A 'Github Pages' \u7684\u4E00\u90E8\u5206\u6258\u7BA1\u548C\u8FD0\u8425\u3002Github \u53EF\u80FD\u6536\u96C6\u548C\u5904\u7406\u4E2A\u4EBA\u6570\u636E\uFF0C\u8FD9\u4E5F\u53EF\u80FD\u5F71\u54CD wled-compile.github.io \u7F51\u9875\u7684\u8BBF\u95EE\u8005\u3002\u4F46\u662F\uFF0C\u6211\u4EEC\u5BF9\u6B64\u6CA1\u6709\u5F71\u54CD\u3002\u8BF7\u9605\u8BFB Github \u9690\u79C1\u58F0\u660E\uFF1A",
      text2: "\u6B64\u5916\uFF0C\u4E00\u65E6\u60A8\u4F7F\u7528'\u5206\u4EAB'\u529F\u80FD\uFF0C\u60A8\u7684 IP \u5730\u5740\u3001\u60A8\u521B\u5EFA\u7684\u6A21\u578B\u4EE5\u53CA\u60A8\u8F93\u5165\u7684\u6240\u6709\u6570\u636E\u5C06\u88AB\u8F6C\u53D1\u5230 https://myhome-control.de \u548C https://github.com/wled-development/wled-wiring-store\u3002\u8FD9\u5BF9\u4E8E\u6B64\u529F\u80FD\u662F\u7EDD\u5BF9\u5FC5\u8981\u7684\u3002https://myhome-control.de \u7684\u6570\u636E\u4FDD\u62A4\u58F0\u660E\u53EF\u5728\u4EE5\u4E0B\u4F4D\u7F6E\u627E\u5230",
      text4: "\u6253\u5F00 Wiring Designer \u65F6\uFF0C\u4F1A\u4E00\u6B21\u6027\u8C03\u7528 https://wled-api.myhome-control.de/counter-api/counter.php \u6765\u7EDF\u8BA1\u5E94\u7528\u4F7F\u7528\u60C5\u51B5\u3002\u4E0D\u4F1A\u8BBE\u7F6E Cookie \u6216\u672C\u5730\u6807\u8BC6\u7B26\u3002\u6B64\u670D\u52A1\u7684\u9519\u8BEF\u3001\u4E0D\u53EF\u7528\u60C5\u51B5\u548C\u8FD4\u56DE\u503C\u90FD\u4F1A\u88AB\u5FFD\u7565\u3002",
      text3: "\u6211\u4EEC\u7684\u7F51\u7AD9\u5305\u542B\u6307\u5411\u6211\u4EEC\u65E0\u6CD5\u63A7\u5236\u7684\u5916\u90E8\u7F51\u7AD9\u7684\u94FE\u63A5\u3002\u6211\u4EEC\u4E0D\u80FD\u5BF9\u6B64\u7B2C\u4E09\u65B9\u5185\u5BB9\u627F\u62C5\u4EFB\u4F55\u8D23\u4EFB\u3002\u76F8\u5E94\u9875\u9762\u7684\u63D0\u4F9B\u8005\u6216\u8FD0\u8425\u5546\u59CB\u7EC8\u5BF9\u94FE\u63A5\u9875\u9762\u7684\u5185\u5BB9\u8D1F\u8D23\u3002\u94FE\u63A5\u9875\u9762\u5728\u94FE\u63A5\u65F6\u5DF2\u68C0\u67E5\u53EF\u80FD\u7684\u6CD5\u5F8B\u8FDD\u89C4\u884C\u4E3A\u3002\u5F53\u65F6\u65E0\u6CD5\u8BC6\u522B\u975E\u6CD5\u5185\u5BB9\u3002\u5982\u679C\u6211\u4EEC\u53D1\u73B0\u4EFB\u4F55\u6CD5\u5F8B\u8FDD\u89C4\u884C\u4E3A\uFF0C\u6211\u4EEC\u5C06\u7ACB\u5373\u5220\u9664\u76F8\u5173\u94FE\u63A5\u3002"
    },
    links: {
      title: "\u6709\u7528\u7684\u94FE\u63A5",
      link1Text: "\u5B98\u65B9 WLED \u6587\u6863\uFF1A",
      link2Text: "WLED \u5E38\u89C1\u95EE\u9898\uFF1A",
      link3Text: "WLED \u8BA1\u7B97\u5668\uFF1A",
      link4Text: "\u6269\u5C55 WLED \u5728\u7EBF\u5B89\u88C5\u7A0B\u5E8F\uFF1A",
      link5Text: "\u5728\u7EBF\u7F16\u8BD1\u60A8\u81EA\u5DF1\u7684 WLED \u8F6F\u4EF6\uFF1A",
      link6Text: "\u8D2D\u4E70 WLED \u63A7\u5236\u5668\uFF08\u5FB7\u56FD\uFF09\uFF1A",
      link7Text: "\u8D2D\u4E70 WLED \u63A7\u5236\u5668\uFF08\u5168\u7403\uFF09\uFF1A"
    },
    contribute: {
      title: "\u8D21\u732E/GitHub",
      text: "\u975E\u5E38\u611F\u8C22\u60A8\u7684\u8D21\u732E\uFF01\u5982\u679C\u60A8\u60F3\u8D21\u732E\uFF0C\u8BF7\u8BBF\u95EE\u9879\u76EE\u7684 GitHub \u94FE\u63A5\uFF1A"
    }
  },
  examples: {
    example1: "ESP32 \u5FAE\u63A7\u5236\u5668 + \u7535\u5E73\u8F6C\u6362\u5668 + DC/DC + 24V LED \u706F\u5E26",
    example2: "ABC! WLED \u63A7\u5236\u5668 + 24V LED \u706F\u5E26",
    example3: "ABC! WLED \u63A7\u5236\u5668 + \u957F 24V LED \u706F\u5E26 + \u7EBF\u8DEF\u8F93\u5165 + \u4EE5\u592A\u7F51",
    example4: "ABC! WLED \u63A7\u5236\u5668 + \u957F\u8DDD\u79BB\u6269\u5C55",
    example5: "ABC! WLED \u63A7\u5236\u5668 + \u6A21\u62DF 24V LED \u706F\u5E26 + PWM \u677F"
  },
  compData: {
    Router: {
      name: "WAN/LAN \u8DEF\u7531\u5668",
      description: "\u901A\u7528 WLAN/LAN \u8DEF\u7531\u5668\u3002",
      descriptionShort: "\u901A\u7528"
    },
    Button: {
      name: "\u6309\u94AE",
      description: "\u901A\u7528\u6309\u94AE\u3002\u6309\u4E0B\u5E76\u4FDD\u6301\u65F6\uFF0C\u89E6\u70B9\u95ED\u5408\u3002\u91CA\u653E\u6309\u94AE\u65F6\uFF0C\u89E6\u70B9\u7ACB\u5373\u6253\u5F00\u3002\u4E0D\u8981\u4E0E\u5F00\u5173\u6DF7\u6DC6\u3002",
      descriptionShort: "\u901A\u7528"
    },
    DC_JACK_FEMALE: {
      name: "DC \u7AEF\u5B50",
      description: "\u7528\u4E8E\u5C06\u5E26 DC \u7AEF\u5B50\u7684\u7535\u6E90\u5206\u79BB\u51FA\u6B63\u6781\uFF08+\uFF09\u548C\u8D1F\u6781\uFF08-\uFF09\u5BFC\u7EBF\u3002",
      descriptionShort: "\u6700\u9AD8 3A"
    },
    Elko: {
      name: "\u7535\u89E3\u7535\u5BB9",
      description: "\u5177\u6709\u53EF\u9009\u7535\u5BB9\u7684\u7535\u89E3\u7535\u5BB9\u3002\u6CE8\u610F\u6781\u6027\uFF01\u901A\u5E38\u7528\u4E8E\u7A33\u5B9A LED \u6216\u5176\u4ED6\u7EC4\u4EF6\u7684\u7535\u6E90\u3002",
      descriptionShort: "\u53EF\u9009\u7535\u5BB9"
    },
    ESP32_30P: {
      name: "ESP32 \u5FAE\u63A7\u5236\u5668 30 \u5F15\u811A",
      description: "ESP32 \u63A7\u5236\u5668\uFF0C30 \u5F15\u811A\u7248\u672C\u3002\u4E5F\u79F0\u4E3A NodeMCU\u3002",
      descriptionShort: "\u63A7\u5236\u5668"
    },
    ESP32_38P: {
      name: "ESP32 \u5FAE\u63A7\u5236\u5668 38 \u5F15\u811A",
      description: "ESP32 \u63A7\u5236\u5668\uFF0C38 \u5F15\u811A\u7248\u672C\u3002\u4E5F\u79F0\u4E3A NodeMCU\u3002",
      descriptionShort: "\u63A7\u5236\u5668"
    },
    ESP32C3D1mini: {
      name: "ESP32-C3 D1 mini",
      description: "D1 mini \u683C\u5F0F\u7684 ESP32-C3 \u63A7\u5236\u5668\u3002WLED \u53EF\u5728\u6B64\u63A7\u5236\u5668\u7C7B\u578B\u4E0A\u8FD0\u884C\uFF0C\u4F46\u529F\u80FD\u53EF\u80FD\u53D7\u9650\u3002",
      descriptionShort: "\u63A7\u5236\u5668"
    },
    ESP32C3_supermini: {
      name: "ESP32-C3 supermini",
      description: "ESP32-C3 \u63A7\u5236\u5668\uFF0Csupermini \u7248\u672C\u3002WLED \u53EF\u5728\u6B64\u63A7\u5236\u5668\u7C7B\u578B\u4E0A\u8FD0\u884C\uFF0C\u4F46\u529F\u80FD\u53EF\u80FD\u53D7\u9650\u3002",
      descriptionShort: "\u63A7\u5236\u5668"
    },
    ESP32D1mini: {
      name: "ESP32 D1 mini",
      description: "D1 mini \u578B\u53F7\u7684 ESP32 \u63A7\u5236\u5668\u3002",
      descriptionShort: "\u63A7\u5236\u5668"
    },
    ESP32S3D1mini: {
      name: "ESP32-S3 D1 mini",
      description: "D1 mini \u578B\u53F7\u7684 ESP32-S3 \u63A7\u5236\u5668\u3002WLED \u53EF\u5728\u6B64\u63A7\u5236\u5668\u7C7B\u578B\u4E0A\u8FD0\u884C\uFF0C\u4F46\u529F\u80FD\u53EF\u80FD\u53D7\u9650\u3002",
      descriptionShort: "\u63A7\u5236\u5668"
    },
    ESP8266D1mini: {
      name: "ESP8266 D1 mini",
      description: "D1 mini \u578B\u53F7\u7684 ESP8266 \u63A7\u5236\u5668\u3002\u4E0D\u518D\u63A8\u8350\u7528\u4E8E\u65B0\u7684 WLED \u9879\u76EE\uFF08\u6027\u80FD\u592A\u5F31\uFF09\u3002",
      descriptionShort: "\u63A7\u5236\u5668"
    },
    InfoNode: {
      name: "\u6587\u672C",
      description: "\u7528\u4E8E\u5728\u56FE\u7EB8\u4E2D\u6DFB\u52A0\u6807\u7B7E\u6216\u6CE8\u91CA\u7684\u6587\u672C\u5143\u7D20\u3002",
      descriptionShort: "\u7528\u4E8E\u6CE8\u91CA\u7B49"
    },
    INMP441: {
      name: "INMP441 \u9EA6\u514B\u98CE",
      description: "INMP441 \u9EA6\u514B\u98CE\u3002\u5B83\u662F WLED \u652F\u6301\u7684\u6570\u5B57\u9EA6\u514B\u98CE\uFF0C\u7528\u4E8E\u58F0\u97F3\u53CD\u5E94\u6548\u679C\uFF0C\u63D0\u4F9B\u9AD8\u8D28\u91CF\u3002",
      descriptionShort: "\u6570\u5B57"
    },
    IR_KY022: {
      name: "KY022 \u7EA2\u5916\u63A5\u6536\u5668",
      description: "KY-022 \u7EA2\u5916\u63A5\u6536\u5668\uFF0CWLED \u652F\u6301\uFF0C\u5141\u8BB8\u4F7F\u7528\u7EA2\u5916\u9065\u63A7\u5668\u63A7\u5236 WLED\u3002",
      descriptionShort: "\u7EA2\u5916"
    },
    IR_TSOP38238: {
      name: "TSOP38238 \u7EA2\u5916\u63A5\u6536\u5668",
      description: "TSOP38238 \u7EA2\u5916\u63A5\u6536\u5668\uFF0CWLED \u652F\u6301\uFF0C\u5141\u8BB8\u4F7F\u7528\u7EA2\u5916\u9065\u63A7\u5668\u63A7\u5236 WLED\u3002",
      descriptionShort: "\u7EA2\u5916"
    },
    Kerko: {
      name: "\u9676\u74F7\u7535\u5BB9",
      description: "\u5177\u6709\u53EF\u9009\u7535\u5BB9\u7684\u9676\u74F7\u7535\u5BB9\u3002\u901A\u5E38\u7528\u4E8E\u5F00\u5173\u7535\u5B50\u7535\u8DEF\u7684\u8F93\u5165\u7AEF\uFF08\u7535\u6E90\u548C\u5730\u4E4B\u95F4\uFF09\u4EE5\u6291\u5236\u566A\u58F0\u3002\u5E94\u4F7F\u7528\u5C3D\u53EF\u80FD\u77ED\u7684\u5F15\u7EBF/\u8D70\u7EBF\u8FDE\u63A5\u3002",
      descriptionShort: "\u53EF\u9009\u7535\u5BB9"
    },
    LineBoxNode: {
      name: "\u77E9\u5F62",
      description: "\u7528\u4E8E\u7ED8\u5236\u77E9\u5F62\uFF08\u586B\u5145\u6216\u6846\uFF09\u7684\u5143\u7D20\u3002",
      descriptionShort: "\u7ED8\u56FE\u5143\u7D20"
    },
    miniOTOFuse: {
      name: "\u4FDD\u9669\u4E1D",
      description: "\u6765\u81EA\u6C7D\u8F66\u7684\u4FDD\u9669\u4E1D\u3002\u9002\u7528\u4E8E\u6700\u9AD8 32V \u7684\u7535\u538B\u3002\u4EC5\u4ECE\u4E13\u4E1A\u7ECF\u9500\u5546\u5904\u8D2D\u4E70\uFF0C\u56E0\u4E3A\u5E02\u573A\u4E0A\u8BB8\u591A\u5EC9\u4EF7\u4EFF\u5236\u54C1\u65E0\u6CD5\u6B63\u5E38\u5DE5\u4F5C\u3002WLED \u8BA1\u7B97\u5668\uFF08www.wled-calculator.github.io\uFF09\u53EF\u7528\u4E8E\u9009\u578B\u3002",
      descriptionShort: "\u53EF\u9009 4-30A"
    },
    FUSE_Board: {
      name: "\u4FDD\u9669\u4E1D\u677F",
      description: "\u7528\u4E8E\u7535\u6E90\u5206\u914D\u548C\u7194\u65AD\u4FDD\u62A4\u3002",
      descriptionShort: "4 \u901A\u9053"
    },
    PIR_HCSR501: {
      name: "HC-SR501 PIR \u4F20\u611F\u5668",
      description: "HCSR501 \u578B PIR \u8FD0\u52A8\u4F20\u611F\u5668\u3002\u53EF\u4E0E WLED \u4E00\u8D77\u4F7F\u7528\u3002",
      descriptionShort: "\u8FD0\u52A8\u68C0\u6D4B\u5668"
    },
    PLUG_LNPE: {
      name: "\u7535\u6E90\u63D2\u5934",
      description: "\u7528\u4E8E 230V \u7535\u6E90\u63D2\u5EA7\u7684\u63D2\u5934\u3002\u8B66\u544A\uFF1A\u6709\u751F\u547D\u5371\u9669\uFF01\u4EC5\u5728\u60A8\u5177\u5907\u76F8\u5E94\u77E5\u8BC6\u65F6\u4F7F\u7528\u3002",
      descriptionShort: "\u7528\u4E8E 230V \u4EA4\u6D41\u7535"
    },
    PSU_HP: {
      name: "\u7535\u6E90",
      description: "\u5177\u6709\u53EF\u8C03\u7535\u538B/\u7535\u6D41\uFF08\u529F\u7387\uFF09\u7684\u7535\u6E90\u3002\u8FD9\u4E9B\u901A\u5E38\u7528\u4E8E\u5927\u578B\u8BBE\u7F6E\u7684\u9AD8\u6027\u80FD\u7535\u6E90\u3002\u7535\u6E90\u63D2\u5934\u5FC5\u987B\u5355\u72EC\u8FDE\u63A5\u3002",
      descriptionShort: "\u53EF\u8C03 V/I"
    },
    PSU_USB: {
      name: "USB \u7535\u6E90",
      description: "USB \u7535\u6E90\uFF0C\u8F93\u51FA\u7535\u538B 5V\uFF0C\u53EF\u8C03\u7535\u6D41\u6700\u9AD8 5A\u3002",
      descriptionShort: "5V\uFF0C\u53EF\u8C03 I"
    },
    PSU_USB_WIRES: {
      name: "USB \u7535\u6E90",
      description: "USB \u7535\u6E90\uFF0C\u8F93\u51FA\u7535\u538B 5V\uFF0C\u53EF\u8C03\u7535\u6D41\u6700\u9AD8 5A\uFF0C\u5E26\u72EC\u7ACB +/- \u7EBF\u3002",
      descriptionShort: "5V\uFF0C\u72EC\u7ACB +/- \u7EBF"
    },
    Resistor: {
      name: "\u7535\u963B\u5668",
      description: "\u5177\u6709\u53EF\u8C03\u963B\u503C\u7684\u7535\u963B\u5668\u3002",
      descriptionShort: "\u53EF\u8C03\u7535\u963B"
    },
    SN74AHCT125N: {
      name: "\u7535\u5E73\u8F6C\u6362\u5668",
      description: "WLED \u63A8\u8350\u7684\u7535\u5E73\u8F6C\u6362\u5668\u7C7B\u578B\u3002\u7535\u5E73\u8F6C\u6362\u5668\u662F\u5C06\u5FAE\u63A7\u5236\u5668\u7684\u63A7\u5236\u4FE1\u53F7\uFF083.3V\uFF09\u8F6C\u6362\u4E3A\u53EF\u5BFB\u5740 LED \u7684 LED \u6570\u636E\u8F93\u5165\uFF085V\uFF09\u7535\u5E73\u6240\u5FC5\u9700\u7684\u3002\u6CA1\u6709\u7535\u5E73\u8F6C\u6362\u5668\uFF0C\u7ECF\u5E38\u4F1A\u51FA\u73B0\u95EA\u70C1\uFF0812V \u548C 24V LED \u51E0\u4E4E\u603B\u662F\u5982\u6B64\uFF09\u3002",
      descriptionShort: "SN74AHCT125N"
    },
    SolderJoint: {
      name: "\u710A\u70B9",
      description: "\u8868\u793A\u710A\u70B9\uFF0C\u4F8B\u5982\u7528\u4E8E\u5C06\u7EBF\u8FDE\u63A5\u5728\u4E00\u8D77\u3002",
      descriptionShort: "\u7528\u4E8E\u5BFC\u7EBF\u7B49"
    },
    WAGO_2X: {
      name: "WAGO \u7AEF\u5B50 2x",
      description: "\u5E7F\u6CDB\u4F7F\u7528\u7684\u5F39\u7C27\u5939\u7AEF\u5B50\uFF0C\u53CC\u5411\u3002",
      descriptionShort: "\u5F39\u7C27\u5939"
    },
    WAGO_3X: {
      name: "WAGO \u7AEF\u5B50 3x",
      description: "\u5E7F\u6CDB\u4F7F\u7528\u7684\u5F39\u7C27\u5939\u7AEF\u5B50\uFF0C\u4E09\u5411\u3002",
      descriptionShort: "\u5F39\u7C27\u5939"
    },
    WAGO_5X: {
      name: "WAGO \u7AEF\u5B50 5x",
      description: "\u5E7F\u6CDB\u4F7F\u7528\u7684\u5F39\u7C27\u5939\u7AEF\u5B50\uFF0C\u4E94\u5411\u3002",
      descriptionShort: "\u5F39\u7C27\u5939"
    },
    WireInfoNode: {
      name: "\u5BFC\u7EBF\u4FE1\u606F",
      description: "\u5173\u4E8E\u5BFC\u7EBF\u7684\u4FE1\u606F\u3002",
      descriptionShort: " "
    },
    WS2812B_5V_30LPM: {
      name: "WS2812B RGB",
      description: "WS2812 RGB LED \u706F\u5E26\uFF0C5V\uFF0C\u6BCF\u7C73 30 \u4E2A LED\uFF0C\u53EF\u5355\u72EC\u5BFB\u5740\u7684 LED\u3002",
      descriptionShort: "5V, 30 LEDs/m"
    },
    WS2812B_5V_74LPM: {
      name: "WS2812B RGB",
      description: "WS2812 RGB LED \u706F\u5E26\uFF0C5V\uFF0C\u6BCF\u7C73 74 \u4E2A LED\uFF0C\u53EF\u5355\u72EC\u5BFB\u5740\u7684 LED\u3002",
      descriptionShort: "5V, 74 LEDs/m"
    },
    WS2812B_5V_96LPM: {
      name: "WS2812B RGB",
      description: "WS2812 RGB LED \u706F\u5E26\uFF0C5V\uFF0C\u6BCF\u7C73 96 \u4E2A LED\uFF0C\u53EF\u5355\u72EC\u5BFB\u5740\u7684 LED\u3002",
      descriptionShort: "5V, 96 LEDs/m"
    },
    WS2812B_5V_144LPM: {
      name: "WS2812B RGB",
      description: "WS2812 RGB LED \u706F\u5E26\uFF0C5V\uFF0C\u6BCF\u7C73 144 \u4E2A LED\uFF0C\u53EF\u5355\u72EC\u5BFB\u5740\u7684 LED\u3002",
      descriptionShort: "5V, 144 LEDs/m"
    },
    SK6812_5V_30LPM: {
      name: "SK6812 RGBW",
      description: "SK6812 RGBW LED \u706F\u5E26\uFF0C5V\uFF0C\u6BCF\u7C73 30 \u4E2A LED\uFF0C\u53EF\u5355\u72EC\u5BFB\u5740\u7684 LED\uFF0C\u5E26\u72EC\u7ACB\u767D\u5149\u901A\u9053\u3002",
      descriptionShort: "5V RGBW, 30 LEDs/m"
    },
    SK6812_5V_144LPM: {
      name: "SK6812 RGBW",
      description: "SK6812 RGBW LED \u706F\u5E26\uFF0C5V\uFF0C\u6BCF\u7C73 144 \u4E2A LED\uFF0C\u53EF\u5355\u72EC\u5BFB\u5740\u7684 LED\uFF0C\u5E26\u72EC\u7ACB\u767D\u5149\u901A\u9053\u3002",
      descriptionShort: "5V RGBW, 144 LEDs/m"
    },
    MHC_V43: {
      name: "WLED V43 \u63A7\u5236\u5668",
      description: "\u7528\u4E8E 5V\u300112V \u6216 24V \u53EF\u5BFB\u5740 LED \u7684\u4E13\u4E1A WLED \u63A7\u5236\u5668\u3002\u5305\u62EC ESP32 \u5FAE\u63A7\u5236\u5668\u3001SN74AHCT \u7535\u5E73\u8F6C\u6362\u5668\u3001\u4FDD\u9669\u4E1D\u3001\u7535\u5BB9\u3001EMI \u6EE4\u6CE2\u5668\u3002\u53EF\u9009\u914D\u4EF6\u5305\u62EC\u4EE5\u592A\u7F51\u9002\u914D\u5668\u3001INMP441 \u9EA6\u514B\u98CE\u3001\u7EBF\u8DEF\u8F93\u5165\u9002\u914D\u5668\u548C USB \u9002\u914D\u5668\u3002",
      descriptionShort: "\u57FA\u4E8E ESP32"
    },
    MHC_V57: {
      name: "WLED PRO V57 \u63A7\u5236\u5668",
      description: "\u7528\u4E8E 5V\u300112V \u6216 24V \u53EF\u5BFB\u5740 LED \u7684\u4E13\u4E1A WLED \u63A7\u5236\u5668\u3002\u5305\u62EC ESP32 \u5FAE\u63A7\u5236\u5668\u3001SN74AHCT \u7535\u5E73\u8F6C\u6362\u5668\u3001\u4FDD\u9669\u4E1D\u3001\u7535\u5BB9\u3001EMI \u6EE4\u6CE2\u5668\u3002\u53EF\u9009\u914D\u4EF6\u5305\u62EC\u4EE5\u592A\u7F51\u9002\u914D\u5668\u3001INMP441 \u9EA6\u514B\u98CE\u3001\u7EBF\u8DEF\u8F93\u5165\u9002\u914D\u5668\u548C USB \u9002\u914D\u5668\u3002",
      descriptionShort: "\u57FA\u4E8E ESP32"
    },
    MHC_SwitchBoard: {
      name: "WLED \u5F00\u5173\u677F",
      description: "\u7EE7\u7535\u5668\u677F\u7684\u66F4\u597D/\u73B0\u4EE3\u66FF\u4EE3\u54C1\uFF0C\u7528\u4E8E\u5B8C\u5168\u5173\u95ED LED\u3002\u5177\u6709\u8FC7\u6D41\u3001\u8FC7\u6E29\u3001\u77ED\u8DEF\u548C\u53CD\u63A5\u4FDD\u62A4\u3002",
      descriptionShort: "\u901A\u7528 5-24V"
    },
    MHC_PWMBoard: {
      name: "WLED PWM \u677F",
      description: "\u8BE5\u677F\u4F7F\u7528 MOSFET \u901A\u8FC7 PWM \u4FE1\u53F7\u63A7\u5236\u6A21\u62DF LED \u706F\u5E26\u30023 \u4E2A\u901A\u9053\uFF0C\u6BCF\u4E2A\u6700\u5927 5A\u3002\u5177\u6709\u8FC7\u6D41\u3001\u8FC7\u6E29\u3001\u77ED\u8DEF\u548C\u53CD\u63A5\u4FDD\u62A4\u3002",
      descriptionShort: "\u901A\u7528 12-48V"
    },
    MHC_RS485_R: {
      name: "RS-485 \u63A5\u6536\u5668",
      description: "RS-485 \u63A5\u6536\u5668\uFF0C\u7528\u4F5C RS-485 \u9002\u914D\u5668\u7684\u8303\u56F4\u6269\u5C55\u5668\u63A5\u6536\u5668\u3002",
      descriptionShort: "RS-485 \u63A5\u6536\u5668"
    },
    MHC_RS485_T: {
      name: "RS-485 \u53D1\u9001\u5668",
      description: "RS-485 \u53D1\u9001\u5668\uFF0C\u4F8B\u5982\u53EF\u4E0E RS-485 \u63A5\u6536\u5668\u914D\u5408\u4F5C\u4E3A\u8303\u56F4\u6269\u5C55\u5668\u4F7F\u7528\u3002",
      descriptionShort: "RS-485 \u53D1\u9001\u5668"
    },
    MHC_Relay5V: {
      name: "5V \u7EE7\u7535\u5668\u677F",
      description: "\u7528\u4E8E 5V \u53EF\u5BFB\u5740 LED \u7684\u4E13\u4E1A\u7EE7\u7535\u5668\u677F\u3002\u5141\u8BB8\u901A\u8FC7\u7EE7\u7535\u5668\u5728\u4E0D\u4F7F\u7528\u65F6\u5173\u95ED LED \u706F\u5E26\uFF0C\u8282\u7701\u80FD\u6E90\uFF0C\u5EF6\u957F LED \u706F\u5E26\u5BFF\u547D\uFF0C\u5E76\u63D0\u9AD8\u5B89\u5168\u6027\u3002\u4E24\u4E2A\u8DEF\u5F84\u5141\u8BB8\u4E24\u4E2A\u72EC\u7ACB\u7684\u63A7\u5236\uFF0C\u6216\u8005\u4F8B\u5982\uFF0C\u63A7\u5236\u4E24\u4E2A\u7535\u6E90\u8F93\u5165\u3002",
      descriptionShort: "\u7528\u4E8E 5V LED"
    },
    MHC_Relay12V: {
      name: "12V \u7EE7\u7535\u5668\u677F",
      description: "\u7528\u4E8E 12V \u53EF\u5BFB\u5740 LED \u7684\u4E13\u4E1A\u7EE7\u7535\u5668\u677F\u3002\u5141\u8BB8\u901A\u8FC7\u7EE7\u7535\u5668\u5728\u4E0D\u4F7F\u7528\u65F6\u5173\u95ED LED \u706F\u5E26\uFF0C\u8282\u7701\u80FD\u6E90\uFF0C\u5EF6\u957F LED \u706F\u5E26\u5BFF\u547D\uFF0C\u5E76\u63D0\u9AD8\u5B89\u5168\u6027\u3002\u4E24\u4E2A\u8DEF\u5F84\u5141\u8BB8\u4E24\u4E2A\u72EC\u7ACB\u7684\u63A7\u5236\uFF0C\u6216\u8005\u4F8B\u5982\uFF0C\u63A7\u5236\u4E24\u4E2A\u7535\u6E90\u8F93\u5165\u3002",
      descriptionShort: "\u7528\u4E8E 12V LED"
    },
    MHC_Relay24V: {
      name: "24V \u7EE7\u7535\u5668\u677F",
      description: "\u7528\u4E8E 24V \u53EF\u5BFB\u5740 LED \u7684\u4E13\u4E1A\u7EE7\u7535\u5668\u677F\u3002\u5141\u8BB8\u901A\u8FC7\u7EE7\u7535\u5668\u5728\u4E0D\u4F7F\u7528\u65F6\u5173\u95ED LED \u706F\u5E26\uFF0C\u8282\u7701\u80FD\u6E90\uFF0C\u5EF6\u957F LED \u706F\u5E26\u5BFF\u547D\uFF0C\u5E76\u63D0\u9AD8\u5B89\u5168\u6027\u3002\u4E24\u4E2A\u8DEF\u5F84\u5141\u8BB8\u4E24\u4E2A\u72EC\u7ACB\u7684\u63A7\u5236\uFF0C\u6216\u8005\u4F8B\u5982\uFF0C\u63A7\u5236\u4E24\u4E2A\u7535\u6E90\u8F93\u5165\u3002",
      descriptionShort: "\u7528\u4E8E 24V LED"
    },
    AUDIO_SOURCE: {
      name: "\u97F3\u9891\u6E90",
      description: "\u901A\u7528\u97F3\u9891\u4FE1\u53F7\u6E90\u3002",
      descriptionShort: "\u7EBF\u8DEF\u8F93\u51FA"
    },
    LM2596_PCB: {
      name: "LM2596 DC/DC",
      description: "\u5177\u6709\u53EF\u8C03\u8F93\u51FA\u7535\u538B\u7684 DC/DC\uFF08\u964D\u538B\uFF09\u8F6C\u6362\u5668\u3002",
      descriptionShort: "\u53EF\u8C03\u8F93\u51FA"
    },
    IRLZ44N: {
      name: "IRLZ44N",
      description: "MOSFET\u3002\u6B64\u7C7B\u578B\u63A8\u8350\u4E0E WLED \u4E00\u8D77\u4F7F\u7528\uFF0C\u53EF\u7528\u4E8E\u63A7\u5236\u6A21\u62DF LED \u706F\u5E26\u3002",
      descriptionShort: "N \u6C9F\u9053 MOSFET"
    },
    DCDC_mini: {
      name: "DC/DC \u8FF7\u4F60",
      description: "\u5177\u6709\u53EF\u8C03\u8F93\u51FA\u7535\u538B\u7684 DC/DC\uFF08\u964D\u538B\uFF09\u8F6C\u6362\u5668\u3002",
      descriptionShort: "\u53EF\u8C03\u8F93\u51FA"
    },
    WS2814_24V_60LPM: {
      name: "WS2814 RGBW",
      description: "RGBW LED \u706F\u5E26\uFF0C\u53EF\u5355\u72EC\u5BFB\u5740\u7684 LED\uFF0C\u6BCF\u7EC4 6 \u4E2A\uFF081 \u4E2A\u903B\u8F91 LED = 6 \u4E2A\u7269\u7406 LED\uFF09\u3002",
      descriptionShort: "24V, 60 LEDs/m"
    },
    WS2813_5V_60LPM: {
      name: "WS2813 RGB",
      description: "\u5E26\u5907\u4EFD\u7EBF\u7684 RGB LED \u706F\u5E26\u3002",
      descriptionShort: "5V, 60 LEDs/m"
    },
    WS2815_12V_30LPM: {
      name: "WS2815 RGB",
      description: "\u5E26\u5907\u4EFD\u7EBF\u7684 RGB LED \u706F\u5E26\u3002",
      descriptionShort: "12V, 30 LEDs/m"
    },
    WS2815_12V_96LPM: {
      name: "WS2815 RGB",
      description: "\u5E26\u5907\u4EFD\u7EBF\u7684 RGB LED \u706F\u5E26\u3002",
      descriptionShort: "12V, 96 LEDs/m"
    },
    WS2815_12V_144LPM: {
      name: "WS2815 RGB",
      description: "\u5E26\u5907\u4EFD\u7EBF\u7684 RGB LED \u706F\u5E26\u3002",
      descriptionShort: "12V, 144 LEDs/m"
    },
    WS2814_12V_30LPM: {
      name: "WS2814 RGBW",
      description: "RGBW LED \u706F\u5E26\uFF0C\u53EF\u5355\u72EC\u5BFB\u5740\u7684 LED\uFF0C\u6BCF\u7EC4 3 \u4E2A\uFF081 \u4E2A\u903B\u8F91 LED = 3 \u4E2A\u7269\u7406 LED\uFF09\u3002",
      descriptionShort: "12V, 30 LEDs/m"
    },
    WS2818_12V_30LPM: {
      name: "WS2818 RGB",
      description: "RGB LED \u706F\u5E26\uFF0C\u53EF\u5355\u72EC\u5BFB\u5740\u7684 LED\uFF0C\u6BCF\u7EC4 3 \u4E2A\uFF081 \u4E2A\u903B\u8F91 LED = 3 \u4E2A\u7269\u7406 LED\uFF09\u3002",
      descriptionShort: "12V, 30 LEDs/m"
    },
    FCOB_12V_720LPM: {
      name: "FCOB RGB",
      description: "FCOB RGB LED \u706F\u5E26\uFF0C720 LEDs/m\uFF08\u6BCF\u7C73\u6BCF\u79CD\u989C\u8272 240 \u4E2A LED\uFF0C20 \u4E2A\u903B\u8F91 LEDs/m\uFF09",
      descriptionShort: "12V, 720 LEDs/m"
    },
    FCOB_24V_720LPM: {
      name: "FCOB RGB",
      description: "FCOB RGB LED \u706F\u5E26\uFF0C720 LEDs/m\uFF08\u6BCF\u7C73\u6BCF\u79CD\u989C\u8272 240 \u4E2A LED\uFF0C20 \u4E2A\u903B\u8F91 LEDs/m\uFF09",
      descriptionShort: "24V, 720 LEDs/m"
    },
    FCOB_24V_784LPM: {
      name: "FCOB RGBW",
      description: "FCOB RGBW LED \u706F\u5E26\uFF0C784 LEDs/m\uFF08\u6BCF\u7C73\u6BCF\u79CD\u989C\u8272 196 \u4E2A LED\uFF0C14 \u4E2A\u903B\u8F91 LEDs/m\uFF09",
      descriptionShort: "24V, 784 LEDs/m"
    },
    APA102_5V_30LPM: {
      name: "APA102 RGB",
      description: "\u5E26\u65F6\u949F\u4FE1\u53F7\u7684 APA102 LED \u706F\u5E26\uFF0C5V\uFF0C\u6BCF\u7C73 30 \u4E2A LED\uFF0C\u53EF\u5355\u72EC\u5BFB\u5740\u7684 LED\u3002",
      descriptionShort: "5V, 30 LEDs/m"
    },
    AN_WHITE_24V_240LPM: {
      name: "\u6A21\u62DF\u767D\u5149",
      description: "\u6A21\u62DF LED \u706F\u5E26\uFF08\u767D\u8272 2835 LED\uFF09\uFF0C24V\uFF0C240 LEDs/m\uFF0C\u6BCF\u6BB52.5\u5398\u7C73\uFF086 \u4E2A LED\uFF09",
      descriptionShort: "24V, 240 \u767D\u5149 LEDs/m"
    },
    AN_RGB_CCT_48V_90LPM: {
      name: "\u6A21\u62DF RGB CCT",
      description: "\u6A21\u62DF RGB CCT LED \u706F\u5E26\uFF085050 LED\uFF09\uFF0C48V\uFF0C90 LEDs/m\uFF0C\u6BCF\u6BB516.65\u5398\u7C73\uFF0815 \u4E2A LED\uFF09",
      descriptionShort: "48V, 90 LEDs/m"
    },
    AN_RGB_24V_120LPM: {
      name: "\u6A21\u62DF RGB",
      description: "\u6A21\u62DF RGB LED \u706F\u5E26\uFF082835 LED\uFF09\uFF0C24V\uFF0C120 LEDs/m\uFF0C\u6BCF\u6BB55\u5398\u7C73\uFF086 \u4E2A LED\uFF09",
      descriptionShort: "24V, 120 LEDs/m"
    },
    WS2805_24V_60LPM: {
      name: "WS2805 RGBW CCT",
      description: "RGBW CCT LED \u706F\u5E26\uFF08\u6570\u5B57\uFF09\uFF0C\u53EF\u5355\u72EC\u5BFB\u5740\u7684 LED\uFF0C\u6BCF\u7EC4 6 \u4E2A\uFF081 \u4E2A\u903B\u8F91 LED = 6 \u4E2A\u7269\u7406 LED\uFF09\u3002",
      descriptionShort: "24V, 60 LEDs/m"
    },
    WS2805_12V_60LPM: {
      name: "WS2805 RGBW CCT",
      description: "RGBW CCT LED \u706F\u5E26\uFF08\u6570\u5B57\uFF09\uFF0C\u53EF\u5355\u72EC\u5BFB\u5740\u7684 LED\uFF0C\u6BCF\u7EC4 6 \u4E2A\uFF081 \u4E2A\u903B\u8F91 LED = 6 \u4E2A\u7269\u7406 LED\uFF09\u3002",
      descriptionShort: "12V, 60 LEDs/m"
    }
  }
};

// src/i18n.ts
var resources = {
  en: {
    main: en_default
  },
  de: {
    main: de_default
  },
  zh: {
    main: zh_default
  }
};
var supportedLngs = {
  en: "English",
  de: "Deutsch",
  zh: "\u7B80\u4F53\u4E2D\u6587"
};
instance.use(Backend).use(initReactI18next).use(Browser).init({
  resources,
  detection: {
    order: ["querystring", "cookie", "localStorage", "sessionStorage", "navigator", "htmlTag", "path", "subdomain"],
    lookupQuerystring: "lng"
  },
  fallbackLng: "en",
  supportedLngs: Object.keys(supportedLngs),
  //lng:"en", //default language
  interpolation: {
    escapeValue: false
    // react already safes from xss
  }
});
var i18n_default = instance;

// node_modules/zustand/esm/vanilla.mjs
var createStoreImpl = (createState) => {
  let state;
  const listeners = /* @__PURE__ */ new Set();
  const setState = (partial, replace) => {
    const nextState = typeof partial === "function" ? partial(state) : partial;
    if (!Object.is(nextState, state)) {
      const previousState = state;
      state = (replace != null ? replace : typeof nextState !== "object" || nextState === null) ? nextState : Object.assign({}, state, nextState);
      listeners.forEach((listener) => listener(state, previousState));
    }
  };
  const getState = () => state;
  const getInitialState = () => initialState;
  const subscribe = (listener) => {
    listeners.add(listener);
    return () => listeners.delete(listener);
  };
  const api = { setState, getState, getInitialState, subscribe };
  const initialState = state = createState(setState, getState, api);
  return api;
};
var createStore = (createState) => createState ? createStoreImpl(createState) : createStoreImpl;

// node_modules/zustand/esm/react.mjs
var import_react12 = __toESM(require_react(), 1);
var identity = (arg) => arg;
function useStore(api, selector = identity) {
  const slice2 = import_react12.default.useSyncExternalStore(
    api.subscribe,
    import_react12.default.useCallback(() => selector(api.getState()), [api, selector]),
    import_react12.default.useCallback(() => selector(api.getInitialState()), [api, selector])
  );
  import_react12.default.useDebugValue(slice2);
  return slice2;
}
var createImpl = (createState) => {
  const api = createStore(createState);
  const useBoundStore = (selector) => useStore(api, selector);
  Object.assign(useBoundStore, api);
  return useBoundStore;
};
var create = (createState) => createState ? createImpl(createState) : createImpl;

// src/simulation/awgToMm2.ts
var SUPPORTED_AWG_VALUES = [8, 10, 12, 14, 16, 18, 20, 22, 24, 26, 28];
var AWG_TO_MM2 = {
  8: 8.37,
  10: 5.26,
  12: 3.31,
  14: 2.08,
  16: 1.31,
  18: 0.82,
  20: 0.52,
  22: 0.33,
  24: 0.2,
  26: 0.13,
  28: 0.08
};
var isSupportedAwgValue = (value) => SUPPORTED_AWG_VALUES.includes(value);
var awgToMm2 = (awg) => isSupportedAwgValue(awg) ? AWG_TO_MM2[awg] : void 0;

// src/simulation/wireResistance.ts
var normalizeWireCrosssectionToMm2 = (crosssection, crosssectionUnit) => {
  if (crosssection == void 0) {
    return {
      ok: false,
      reason: "missing_crosssection",
      message: "Wire cross section is missing."
    };
  }
  if (!Number.isFinite(crosssection) || crosssection <= 0) {
    return {
      ok: false,
      reason: "invalid_crosssection",
      message: "Wire cross section must be a positive number."
    };
  }
  if (crosssectionUnit === "mm2") {
    return { ok: true, crosssectionMm2: crosssection };
  }
  if (crosssectionUnit === "AWG") {
    const crosssectionMm2 = awgToMm2(crosssection);
    if (crosssectionMm2 == void 0) {
      return {
        ok: false,
        reason: "unsupported_awg",
        message: `Unsupported AWG value: ${crosssection}.`
      };
    }
    return { ok: true, crosssectionMm2 };
  }
  return {
    ok: false,
    reason: "unsupported_crosssection_unit",
    message: `Unsupported wire cross section unit: ${String(crosssectionUnit)}.`
  };
};

// src/wires/wireAmpacity.ts
var ampacityErrorReason = (reason) => {
  if (reason === "missing_crosssection" || reason === "invalid_crosssection" || reason === "unsupported_crosssection_unit" || reason === "unsupported_awg") {
    return reason;
  }
  return "invalid_crosssection";
};
var DEFAULT_WIRE_AMPACITY_SETTINGS = {
  installation: "surface",
  ambientTempC: 25
};
var METRIC_CROSSSECTIONS_MM2 = [0.25, 0.34, 0.5, 0.75, 1, 1.5, 2.5, 4, 6];
var METRIC_MAX_CURRENTS_A = {
  surface: [4.5, 6, 7.5, 12, 15, 19.5, 27, 36, 46],
  conduit: [2.8, 4, 6, 9, 11, 16.5, 23, 30, 38],
  insulatedWall: [2, 3, 5, 7, 9, 15.5, 18.5, 25, 32]
};
var AWG_VALUES = [24, 22, 20, 18, 16, 14, 12, 10, 8];
var AWG_CROSSSECTIONS_MM2 = [0.205, 0.324, 0.519, 0.823, 1.31, 2.08, 3.31, 5.26, 8.34];
var AWG_MAX_CURRENTS_A = {
  surface: [3.7, 5.7, 7.8, 13.2, 17.8, 22.7, 31.1, 39.7, 52.3],
  conduit: [2.3, 3.8, 6.2, 9.9, 14.4, 19.2, 26.2, 33, 43],
  insulatedWall: [1.6, 2.9, 5.2, 7.7, 12.1, 15.9, 21.5, 27.6, 36.4]
};
var TEMPERATURES_C = [10, 15, 20, 25, 30, 35, 40, 45, 50, 55, 60];
var TEMPERATURE_FACTORS = [1.22, 1.17, 1.12, 1.06, 1, 0.94, 0.87, 0.79, 0.71, 0.61, 0.5];
var USB_AWG_SPECIAL_AMPACITY_A = /* @__PURE__ */ new Map([
  [26, 1.3],
  [28, 0.85]
]);
var USB_METRIC_SPECIAL_AMPACITY_A = /* @__PURE__ */ new Map([
  [0.25, 3.5],
  [0.14, 1.5]
]);
var clamp = (value, min, max) => Math.min(max, Math.max(min, value));
var interpolate = (x, xs, ys) => {
  if (x <= xs[0]) return ys[0];
  const lastIndex = xs.length - 1;
  if (x >= xs[lastIndex]) return ys[lastIndex];
  for (let index = 0; index < lastIndex; index += 1) {
    const x0 = xs[index];
    const x1 = xs[index + 1];
    if (x < x0 || x > x1) continue;
    const ratio = (x - x0) / (x1 - x0);
    return ys[index] + ratio * (ys[index + 1] - ys[index]);
  }
  return ys[lastIndex];
};
var temperatureFactor = (ambientTempC) => interpolate(clamp(ambientTempC, 10, 60), TEMPERATURES_C, TEMPERATURE_FACTORS);
var metricAmpacityA = (crosssectionMm2, installation) => interpolate(crosssectionMm2, METRIC_CROSSSECTIONS_MM2, METRIC_MAX_CURRENTS_A[installation]);
var awgAmpacityA = (awg, installation) => {
  const index = AWG_VALUES.indexOf(awg);
  return index >= 0 ? {
    ampacityA: AWG_MAX_CURRENTS_A[installation][index],
    crosssectionMm2: AWG_CROSSSECTIONS_MM2[index]
  } : void 0;
};
var normalizeWireAmpacitySettings = (settings) => ({
  installation: settings?.installation === "conduit" || settings?.installation === "insulatedWall" ? settings.installation : DEFAULT_WIRE_AMPACITY_SETTINGS.installation,
  ambientTempC: clamp(
    typeof settings?.ambientTempC === "number" && Number.isFinite(settings.ambientTempC) ? settings.ambientTempC : DEFAULT_WIRE_AMPACITY_SETTINGS.ambientTempC,
    10,
    60
  )
});
var wireAmpacityA = (crosssection, unit, installation = DEFAULT_WIRE_AMPACITY_SETTINGS.installation, ambientTempC = DEFAULT_WIRE_AMPACITY_SETTINGS.ambientTempC, physType) => {
  if (unit === "AWG" && typeof crosssection === "number") {
    const specialAmpacityA = USB_AWG_SPECIAL_AMPACITY_A.get(crosssection);
    if (specialAmpacityA !== void 0) {
      const normalized2 = normalizeWireCrosssectionToMm2(crosssection, unit);
      if (!normalized2.ok) return { ok: false, reason: ampacityErrorReason(normalized2.reason) };
      return {
        ok: true,
        ampacityA: specialAmpacityA,
        crosssectionMm2: normalized2.crosssectionMm2,
        source: "usb-awg-special"
      };
    }
    const awg = awgAmpacityA(crosssection, installation);
    if (!awg) return { ok: false, reason: "unsupported_awg" };
    return {
      ok: true,
      ampacityA: awg.ampacityA * temperatureFactor(ambientTempC),
      crosssectionMm2: awg.crosssectionMm2,
      source: "awg-table"
    };
  }
  const normalized = normalizeWireCrosssectionToMm2(crosssection, unit);
  if (!normalized.ok) return { ok: false, reason: ampacityErrorReason(normalized.reason) };
  if (physType === "usb" && unit === "mm2" && typeof crosssection === "number") {
    const specialAmpacityA = USB_METRIC_SPECIAL_AMPACITY_A.get(crosssection);
    if (specialAmpacityA !== void 0) {
      return {
        ok: true,
        ampacityA: specialAmpacityA,
        crosssectionMm2: normalized.crosssectionMm2,
        source: "usb-metric-special"
      };
    }
  }
  return {
    ok: true,
    ampacityA: metricAmpacityA(normalized.crosssectionMm2, installation) * temperatureFactor(ambientTempC),
    crosssectionMm2: normalized.crosssectionMm2,
    source: "metric-table"
  };
};

// src/check/checkSettingsStore.ts
var DEFAULT_DIAGRAM_CHECK_SETTINGS = {
  wireAmpacity: DEFAULT_WIRE_AMPACITY_SETTINGS
};
var normalizeDiagramCheckSettings = (settings) => ({
  wireAmpacity: normalizeWireAmpacitySettings(settings?.wireAmpacity)
});
var useDiagramCheckSettingsStore = create((set) => ({
  settings: DEFAULT_DIAGRAM_CHECK_SETTINGS,
  setWireAmpacitySettings: (wireAmpacity) => set(() => ({
    settings: {
      wireAmpacity: normalizeWireAmpacitySettings(wireAmpacity)
    }
  })),
  setSettingsFromExport: (settings) => set(() => ({
    settings: normalizeDiagramCheckSettings(settings)
  }))
}));

// src/utils/componentDisplayName.ts
var defaultTranslate = (key) => String(i18n_default.t(key, { ns: "main" }));
var getComponentDisplayName = (component, fallbackId, translate = defaultTranslate) => {
  const name = component?.name?.trim();
  if (name) return translate(name);
  return component?.technicalID || fallbackId || "";
};

// src/check/checkContext.ts
var keyOf = (nodeId, handleId) => `${nodeId}::${handleId}`;
var UnionFind = class {
  parent = /* @__PURE__ */ new Map();
  add(value) {
    if (!this.parent.has(value)) {
      this.parent.set(value, value);
    }
  }
  find(value) {
    const parent = this.parent.get(value);
    if (!parent || parent === value) {
      return value;
    }
    const root = this.find(parent);
    this.parent.set(value, root);
    return root;
  }
  union(a, b) {
    this.add(a);
    this.add(b);
    const rootA = this.find(a);
    const rootB = this.find(b);
    if (rootA !== rootB) {
      this.parent.set(rootB, rootA);
    }
  }
};
var getInputFieldValue = (node, technicalID) => node.data.inputFields?.find((field) => field.technicalID === technicalID)?.value;
var hasInputField = (node, technicalID) => Boolean(technicalID && node.data.inputFields?.some((field) => field.technicalID === technicalID));
var getNodeHandleById = (node, handleId) => allVisibleHandles(node).find((handle) => handle.hid === handleId);
var isPassiveJoinNode = (node) => ["SolderJoint", "WAGO_2X", "WAGO_3X", "WAGO_5X"].includes(node.data.technicalID);
var isHiddenByCondition = (node, handle) => handle.hideConditions?.some((condition) => {
  const selectedValue = node.data.selectFields?.find((field) => field.technicalID === condition.selectHID)?.selectedValue;
  return selectedValue !== void 0 && condition.values.includes(selectedValue);
}) || false;
var repeatedHandleTemplateId = (handle) => typeof handle.repeatIndex === "number" ? handle.hid.replace(new RegExp(`_${handle.repeatIndex}$`), "") : void 0;
var resolveRepeatedRelatedHandleIds = (node, relatedToHandle, repeatIndex) => {
  if (repeatIndex === void 0) return relatedToHandle;
  return relatedToHandle?.map((relatedHandleId) => {
    const relatedTemplate = node.data.handles?.find((candidate) => candidate.hid === relatedHandleId && candidate.repeated === "yes");
    return relatedTemplate ? `${relatedHandleId}_${repeatIndex}` : relatedHandleId;
  });
};
var hydrateRepeatedHandle = (node, handle) => {
  const templateId = repeatedHandleTemplateId(handle);
  const template = templateId ? node.data.handles?.find((candidate) => candidate.hid === templateId && candidate.repeated === "yes") : void 0;
  const hydrated = template ? { ...template, ...handle } : handle;
  return {
    ...hydrated,
    relatedToHandle: resolveRepeatedRelatedHandleIds(node, hydrated.relatedToHandle, handle.repeatIndex)
  };
};
var repeatedVisibleHandles = (node) => (node.data.repeatedHandleArray || []).map((handle) => hydrateRepeatedHandle(node, handle));
var allVisibleHandles = (node) => [
  ...node.data.handles || [],
  ...repeatedVisibleHandles(node)
].filter((handle) => !isHiddenByCondition(node, handle));
var allHandles = (node) => [
  ...node.data.handles || [],
  ...repeatedVisibleHandles(node)
];
var inferRawFunctions = (handle) => handle.functions || [];
var resistorTerminalIds = /* @__PURE__ */ new Set(["1", "2"]);
var inferFunctions = (node, handle, rawFunctions) => {
  if (node.data.technicalID === "Resistor" && resistorTerminalIds.has(handle.hid)) {
    return ["passive"];
  }
  return rawFunctions;
};
var hasVoltageOutputFunction = (functions) => functions.some((fn) => fn === "suppl_out" || fn === "dig_out" || fn === "dig_clock_out" || fn === "dig_backup_out" || fn === "pwm_out" || fn === "usb_power_out");
var inferVoltageOut = (node, handle, functions) => {
  if (!hasVoltageOutputFunction(functions)) {
    return void 0;
  }
  if (handle.VoutDependency) {
    const inputFieldValue = getInputFieldValue(node, handle.VoutDependency);
    if (typeof inputFieldValue === "number") {
      return inputFieldValue;
    }
  }
  if (typeof handle.Vout === "number" && handle.Vout > 0) {
    return handle.Vout;
  }
  const sourceVoltage = getInputFieldValue(node, "source_voltage");
  if (functions.includes("suppl_out") && typeof sourceVoltage === "number") {
    return sourceVoltage;
  }
  return void 0;
};
var hasVoltageInputFunction = (functions) => functions.some((fn) => fn === "suppl_in" || fn === "dig_in" || fn === "dig_clock_in" || fn === "dig_backup_in" || fn === "pwm_in_R" || fn === "pwm_in_G" || fn === "pwm_in_B" || fn === "pwm_in_W" || fn === "pwm_in_WW" || fn === "usb_full");
var inferVoltageRange = (handle, functions) => {
  if (!hasVoltageInputFunction(functions)) {
    return {};
  }
  if (typeof handle.tolVmin === "number" || typeof handle.tolVmax === "number") {
    return {
      voltageMin: handle.tolVmin,
      voltageMax: handle.tolVmax
    };
  }
  return {};
};
var buildCheckHandle = (node, handle, edges) => {
  const rawFunctions = inferRawFunctions(handle);
  const functions = inferFunctions(node, handle, rawFunctions);
  const voltageRange = inferVoltageRange(handle, functions);
  return {
    key: keyOf(node.id, handle.hid),
    node,
    handle,
    rawFunctions,
    functions,
    connectedEdges: edges.filter((edge) => edge.source === node.id && edge.sourceHandle === handle.hid || edge.target === node.id && edge.targetHandle === handle.hid),
    voltageOut: inferVoltageOut(node, handle, functions),
    ...voltageRange
  };
};
var uniqueBy = (items, keyOfItem) => Array.from(new Map(items.map((item) => [keyOfItem(item), item])).values());
var classificationFunctions = (handle) => handle.functions;
var hasExclusiveFunction = (handle, functions) => {
  const handleFunctions = classificationFunctions(handle);
  return handleFunctions.length === 1 && functions.includes(handleFunctions[0]);
};
var classifyNet = (handles) => {
  const classifications = /* @__PURE__ */ new Set();
  if (handles.some((handle) => handle.functions.includes("gnd"))) {
    classifications.add("gnd_net_type");
  }
  if (handles.some((handle) => classificationFunctions(handle).includes("suppl_out"))) {
    classifications.add("suppl_net_type");
  }
  if (handles.some((handle) => hasExclusiveFunction(handle, ["dig_out", "dig_clock_out", "dig_backup_out"]))) {
    classifications.add("digital_net_type");
  }
  if (handles.some((handle) => hasExclusiveFunction(handle, ["pwm_out"]))) {
    classifications.add("pwm_net_type");
  }
  if (handles.some((handle) => hasExclusiveFunction(handle, ["an_out"]))) {
    classifications.add("analog_net_type");
  }
  if (handles.some((handle) => hasExclusiveFunction(handle, ["audio_out"]))) {
    classifications.add("audio_net_type");
  }
  if (handles.some((handle) => classificationFunctions(handle).includes("eth"))) {
    classifications.add("eth_net_type");
  }
  if (handles.some((handle) => hasExclusiveFunction(handle, ["usb_power_out"]))) {
    classifications.add("usb_net_type");
  }
  if (handles.some((handle) => classificationFunctions(handle).includes("rs485_A"))) {
    classifications.add("rs485_a_net_type");
  }
  if (handles.some((handle) => classificationFunctions(handle).includes("rs485_B"))) {
    classifications.add("rs485_b_net_type");
  }
  if (handles.some((handle) => classificationFunctions(handle).includes("neutral_out"))) {
    classifications.add("N_net_type");
  }
  if (handles.some((handle) => classificationFunctions(handle).includes("line_out"))) {
    classifications.add("L_net_type");
  }
  if (handles.some((handle) => classificationFunctions(handle).includes("pe_out"))) {
    classifications.add("PE_net_type");
  }
  return Array.from(classifications);
};
var isSourceHandle = (handle) => classificationFunctions(handle).some((fn) => fn === "suppl_out" || fn === "dig_out" || fn === "dig_clock_out" || fn === "dig_backup_out" || fn === "pwm_out" || fn === "an_out" || fn === "audio_out" || fn === "eth" || fn === "usb_power_out" || fn === "rs485_A" || fn === "rs485_B" || fn === "neutral_out" || fn === "line_out" || fn === "pe_out");
var isSinkHandle = (handle) => handle.functions.some((fn) => fn === "suppl_in" || fn === "dig_in" || fn === "dig_clock_in" || fn === "dig_backup_in" || fn === "pwm_in_R" || fn === "pwm_in_G" || fn === "pwm_in_B" || fn === "pwm_in_W" || fn === "pwm_in_WW" || fn === "an_in" || fn === "audio_in" || fn === "eth" || fn === "usb_full" || fn === "neutral_in" || fn === "line_in" || fn === "pe_in");
var createNet = (id, layer, handles, edges, childNetIds = []) => {
  const uniqueHandles2 = uniqueBy(handles, (handle) => handle.key);
  const uniqueEdges = uniqueBy(edges, (edge) => edge.id);
  return {
    id,
    layer,
    childNetIds: uniqueBy(childNetIds, (childNetId) => childNetId),
    classifications: classifyNet(uniqueHandles2),
    handles: uniqueHandles2,
    edges: uniqueEdges,
    componentIds: uniqueBy(uniqueHandles2.map((handle) => handle.node.id), (nodeId) => nodeId),
    sourceHandles: uniqueHandles2.filter(isSourceHandle),
    sinkHandles: uniqueHandles2.filter(isSinkHandle)
  };
};
var netByHandleKey = (nets) => {
  const byHandleKey = /* @__PURE__ */ new Map();
  nets.forEach((net) => {
    net.handles.forEach((handle) => {
      byHandleKey.set(handle.key, net);
    });
  });
  return byHandleKey;
};
var createElementaryNets = (handles, edges) => {
  const uf = new UnionFind();
  const handleByKey = new Map(handles.map((handle) => [handle.key, handle]));
  handles.forEach((handle) => uf.add(handle.key));
  edges.forEach((edge) => {
    if (!edge.sourceHandle || !edge.targetHandle) return;
    const sourceKey = keyOf(edge.source, edge.sourceHandle);
    const targetKey2 = keyOf(edge.target, edge.targetHandle);
    if (handleByKey.has(sourceKey) && handleByKey.has(targetKey2)) {
      uf.union(sourceKey, targetKey2);
    }
  });
  const handlesByNode3 = /* @__PURE__ */ new Map();
  handles.forEach((handle) => {
    handlesByNode3.set(handle.node.id, [...handlesByNode3.get(handle.node.id) || [], handle]);
  });
  handlesByNode3.forEach((nodeHandles) => {
    if (!isPassiveJoinNode(nodeHandles[0].node)) return;
    nodeHandles.forEach((handle, index) => {
      nodeHandles.slice(index + 1).forEach((candidate) => {
        uf.union(handle.key, candidate.key);
      });
    });
  });
  const handlesByRoot = /* @__PURE__ */ new Map();
  handles.forEach((handle) => {
    const root = uf.find(handle.key);
    handlesByRoot.set(root, [...handlesByRoot.get(root) || [], handle]);
  });
  const netsByRoot = /* @__PURE__ */ new Map();
  handlesByRoot.forEach((netHandles, root) => {
    netsByRoot.set(root, createNet(`elementary:${root}`, "elementary", netHandles, []));
  });
  edges.forEach((edge) => {
    if (!edge.sourceHandle) return;
    const sourceKey = keyOf(edge.source, edge.sourceHandle);
    const root = handleByKey.has(sourceKey) ? uf.find(sourceKey) : void 0;
    const net = root ? netsByRoot.get(root) : void 0;
    if (net) {
      net.edges.push(edge);
    }
  });
  return Array.from(netsByRoot.values()).filter((net) => net.edges.length > 0).map((net) => createNet(net.id, net.layer, net.handles, net.edges, net.childNetIds));
};
var createGroupedNets = (childNets, layer, connectionPairs) => {
  const uf = new UnionFind();
  const childNetById = new Map(childNets.map((net) => [net.id, net]));
  childNets.forEach((net) => uf.add(net.id));
  connectionPairs.forEach(([a, b]) => {
    if (childNetById.has(a) && childNetById.has(b)) {
      uf.union(a, b);
    }
  });
  const childNetsByRoot = /* @__PURE__ */ new Map();
  childNets.forEach((net) => {
    const root = uf.find(net.id);
    childNetsByRoot.set(root, [...childNetsByRoot.get(root) || [], net]);
  });
  return Array.from(childNetsByRoot.entries()).map(([root, groupedChildNets]) => createNet(
    `${layer}:${root}`,
    layer,
    groupedChildNets.flatMap((net) => net.handles),
    groupedChildNets.flatMap((net) => net.edges),
    groupedChildNets.map((net) => net.id)
  ));
};
var inheritSupplyClassificationFromParentNets = (nets, parentNetByHandleKey) => nets.map((net) => {
  if (net.classifications.includes("suppl_net_type")) return net;
  const hasSupplyParentNet = net.handles.some((handle) => parentNetByHandleKey.get(handle.key)?.classifications.includes("suppl_net_type"));
  if (!hasSupplyParentNet) return net;
  return {
    ...net,
    classifications: [...net.classifications, "suppl_net_type"]
  };
});
var getFuseConnectionPairs = (nodes, handleByKey, childNetByHandleKey) => nodes.flatMap((node) => (node.data.internalConnections || []).filter((connection) => connection.kind === "fuse").flatMap((connection) => {
  const fromHandle = handleByKey.get(keyOf(node.id, connection.fromHandle));
  const toHandle = handleByKey.get(keyOf(node.id, connection.toHandle));
  if (!fromHandle || !toHandle) return [];
  const fromNet = childNetByHandleKey.get(fromHandle.key);
  const toNet = childNetByHandleKey.get(toHandle.key);
  if (!fromNet || !toNet || fromNet.id === toNet.id) return [];
  return [[fromNet.id, toNet.id]];
}));
var fixedVoutMatches = (a, b) => typeof a.handle.Vout === "number" && typeof b.handle.Vout === "number" && a.handle.Vout > 0 && b.handle.Vout > 0 && Math.abs(a.handle.Vout - b.handle.Vout) < 0.5;
var sameInputFieldDependency = (a, b) => Boolean(
  a.handle.VoutDependency && a.handle.VoutDependency === b.handle.VoutDependency && hasInputField(a.node, a.handle.VoutDependency)
);
var hasFunction = (handle, fn) => handle.functions.includes(fn);
var isInternalShort = (a, b) => a.node.id === b.node.id && Boolean(a.node.data.internalConnections?.some((connection) => connection.kind === "short" && (connection.fromHandle === a.handle.hid && connection.toHandle === b.handle.hid || connection.fromHandle === b.handle.hid && connection.toHandle === a.handle.hid)));
var shouldLinkThroughComponent = (a, b) => {
  if (a.node.id !== b.node.id || a.key === b.key) return false;
  if (isInternalShort(a, b)) return true;
  if (hasFunction(a, "gnd") && hasFunction(b, "gnd")) return true;
  if (hasFunction(a, "suppl_out") && hasFunction(b, "suppl_in")) {
    return a.handle.VoutDependency === b.handle.hid;
  }
  if (hasFunction(b, "suppl_out") && hasFunction(a, "suppl_in")) {
    return b.handle.VoutDependency === a.handle.hid;
  }
  if (hasFunction(a, "suppl_out") && hasFunction(b, "suppl_out")) {
    return fixedVoutMatches(a, b) || sameInputFieldDependency(a, b);
  }
  if (a.node.data.group === "led" && hasFunction(a, "suppl_in") && hasFunction(b, "suppl_in")) {
    return true;
  }
  return false;
};
var shouldLinkDigitalNetsThroughResistor = (a, b, aNet, bNet) => a.node.id === b.node.id && a.key !== b.key && isPassiveSeriesSignalPair(a, b) && netHasDigitalEndpoint(aNet) && netHasDigitalEndpoint(bNet);
var getComponentConnectionPairs = (handles, childNetByHandleKey, options = {}) => {
  const handlesByNode3 = /* @__PURE__ */ new Map();
  const pairs = [];
  handles.forEach((handle) => {
    handlesByNode3.set(handle.node.id, [...handlesByNode3.get(handle.node.id) || [], handle]);
  });
  handlesByNode3.forEach((nodeHandles) => {
    nodeHandles.forEach((handle, index) => {
      nodeHandles.slice(index + 1).forEach((candidate) => {
        const net = childNetByHandleKey.get(handle.key);
        const candidateNet = childNetByHandleKey.get(candidate.key);
        if (!net || !candidateNet || net.id === candidateNet.id) return;
        if (options.skipFusePassThroughPairs && isFusePassThrough(handle, candidate)) return;
        if (options.skipLedSupplyInputPassThroughPairs && isLedSupplyInputPassThrough(handle, candidate)) return;
        if (shouldLinkThroughComponent(handle, candidate) || shouldLinkDigitalNetsThroughResistor(handle, candidate, net, candidateNet)) {
          pairs.push([net.id, candidateNet.id]);
        }
      });
    });
  });
  return pairs;
};
var isFusePassThrough = (a, b) => a.node.id === b.node.id && Boolean(a.node.data.internalConnections?.some((connection) => connection.kind === "fuse" && (connection.fromHandle === a.handle.hid && connection.toHandle === b.handle.hid || connection.fromHandle === b.handle.hid && connection.toHandle === a.handle.hid)));
var isLedSupplyInputPassThrough = (a, b) => {
  if (a.node.id !== b.node.id || a.key === b.key) return false;
  return a.node.data.group === "led" && isSupplyInputPassThrough(a, b);
};
var isSupplyInputPassThrough = (a, b) => {
  if (a.node.id !== b.node.id || a.key === b.key) return false;
  return a.functions.includes("suppl_in") && b.functions.includes("suppl_in");
};
var netHasDigitalEndpoint = (net) => net.classifications.includes("digital_net_type") || net.handles.some((handle) => hasFunction(handle, "dig_in") || hasFunction(handle, "dig_clock_in") || hasFunction(handle, "dig_backup_in") || hasFunction(handle, "dig_out") || hasFunction(handle, "dig_clock_out") || hasFunction(handle, "dig_backup_out"));
var isPassiveSeriesSignalPair = (a, b) => {
  if (a.node.id !== b.node.id || a.node.data.technicalID !== "Resistor") return false;
  if (a.key === b.key) return false;
  const nodeHandles = [...a.node.data.handles || [], ...a.node.data.repeatedHandleArray || []];
  return nodeHandles.length === 2 && hasFunction(a, "passive") && hasFunction(b, "passive");
};
var isSignalPassThrough = (a, b) => isPassiveSeriesSignalPair(a, b);
function createDiagramCheckContext(nodes, edges) {
  const handles = nodes.flatMap((node) => allVisibleHandles(node).map((handle) => buildCheckHandle(node, handle, edges)));
  const handleByKey = new Map(handles.map((handle) => [handle.key, handle]));
  const wiredHandlesByKey = /* @__PURE__ */ new Map();
  const elementaryNets = createElementaryNets(handles, edges);
  const elementaryNetByHandleKey = netByHandleKey(elementaryNets);
  const fusedNets = createGroupedNets(
    elementaryNets,
    "fused",
    getFuseConnectionPairs(nodes, handleByKey, elementaryNetByHandleKey)
  );
  const fusedNetByHandleKey = netByHandleKey(fusedNets);
  const componentLinkedNets = createGroupedNets(
    fusedNets,
    "component-linked",
    getComponentConnectionPairs(handles, fusedNetByHandleKey)
  );
  const componentLinkedNetByHandleKey = netByHandleKey(componentLinkedNets);
  const componentLinkedElementaryBasedNets = inheritSupplyClassificationFromParentNets(
    createGroupedNets(
      elementaryNets,
      "component-linked-elementary-based",
      getComponentConnectionPairs(handles, elementaryNetByHandleKey, {
        skipFusePassThroughPairs: true,
        skipLedSupplyInputPassThroughPairs: true
      })
    ),
    componentLinkedNetByHandleKey
  );
  const componentLinkedElementaryBasedNetByHandleKey = netByHandleKey(componentLinkedElementaryBasedNets);
  const nets = componentLinkedNets;
  const netByHandleKeyMap = componentLinkedNetByHandleKey;
  const nodeById = new Map(nodes.map((node) => [node.id, node]));
  const invalidWires = edges.flatMap((edge) => {
    const refs = [
      { side: "source", nodeId: edge.source, handleId: edge.sourceHandle },
      { side: "target", nodeId: edge.target, handleId: edge.targetHandle }
    ];
    return refs.flatMap((ref) => {
      const node = nodeById.get(ref.nodeId);
      if (!node) {
        return [{ edge, side: ref.side, handleId: ref.handleId, reason: "missing-node" }];
      }
      if (!ref.handleId) {
        return [{ edge, side: ref.side, node, handleId: ref.handleId, reason: "missing-handle" }];
      }
      const visibleHandle = allVisibleHandles(node).some((handle) => handle.hid === ref.handleId);
      if (visibleHandle) return [];
      const knownHiddenHandle = allHandles(node).some((handle) => handle.hid === ref.handleId);
      return [{
        edge,
        side: ref.side,
        node,
        handleId: ref.handleId,
        reason: knownHiddenHandle ? "hidden-handle" : "missing-handle"
      }];
    });
  });
  edges.forEach((edge) => {
    if (!edge.sourceHandle || !edge.targetHandle) return;
    const source = handleByKey.get(keyOf(edge.source, edge.sourceHandle));
    const target = handleByKey.get(keyOf(edge.target, edge.targetHandle));
    if (!source || !target) return;
    wiredHandlesByKey.set(source.key, [...wiredHandlesByKey.get(source.key) || [], target]);
    wiredHandlesByKey.set(target.key, [...wiredHandlesByKey.get(target.key) || [], source]);
  });
  const resolveVoltageOut = (handle, visited = /* @__PURE__ */ new Set()) => {
    if (!hasVoltageOutputFunction(handle.functions)) {
      return void 0;
    }
    const dependency = handle.handle.VoutDependency;
    if (dependency) {
      const inputFieldValue = getInputFieldValue(handle.node, dependency);
      if (typeof inputFieldValue === "number") {
        return inputFieldValue;
      }
      const dependencyHandle = getNodeHandleById(handle.node, dependency);
      if (dependencyHandle) {
        const dependencyCheckHandle = handleByKey.get(keyOf(handle.node.id, dependencyHandle.hid));
        if (dependencyCheckHandle && !visited.has(dependencyCheckHandle.key)) {
          visited.add(dependencyCheckHandle.key);
          const dependencyOutputs = externallyPowerReachableHandles(dependencyCheckHandle).filter((candidate) => hasVoltageOutputFunction(candidate.functions));
          const resolvedVoltage = dependencyOutputs.map((candidate) => resolveVoltageOut(candidate, new Set(visited))).find((voltage) => voltage !== void 0);
          if (resolvedVoltage !== void 0) {
            return resolvedVoltage;
          }
        }
      }
    }
    if (typeof handle.handle.Vout === "number" && handle.handle.Vout > 0) {
      return handle.handle.Vout;
    }
    return handle.voltageOut;
  };
  const reachableHandles = (handle, canPassThrough) => {
    const visited = /* @__PURE__ */ new Set();
    const queue = [handle];
    while (queue.length > 0) {
      const current = queue.shift();
      if (!current || visited.has(current.key)) continue;
      visited.add(current.key);
      const net = elementaryNetByHandleKey.get(current.key);
      net?.handles.forEach((candidate) => {
        if (!visited.has(candidate.key)) queue.push(candidate);
      });
      handles.filter((candidate) => canPassThrough(current, candidate)).forEach((candidate) => {
        if (!visited.has(candidate.key)) queue.push(candidate);
      });
    }
    return handles.filter((candidate) => visited.has(candidate.key));
  };
  const powerReachableHandles = (handle) => reachableHandles(handle, (current, candidate) => isInternalShort(current, candidate) || isFusePassThrough(current, candidate) || isSupplyInputPassThrough(current, candidate));
  const externallyPowerReachableHandles = (handle) => {
    const externalHandles = handle.connectedEdges.flatMap((edge) => {
      const sourceKey = edge.sourceHandle ? keyOf(edge.source, edge.sourceHandle) : void 0;
      const targetKey2 = edge.targetHandle ? keyOf(edge.target, edge.targetHandle) : void 0;
      const counterpartKey = sourceKey === handle.key ? targetKey2 : sourceKey;
      const counterpart = counterpartKey ? handleByKey.get(counterpartKey) : void 0;
      return counterpart && counterpart.node.id !== handle.node.id ? [counterpart] : [];
    });
    const visited = /* @__PURE__ */ new Set();
    const queue = [...externalHandles];
    while (queue.length > 0) {
      const current = queue.shift();
      if (!current || visited.has(current.key)) continue;
      visited.add(current.key);
      const wiredHandles = wiredHandlesByKey.get(current.key) || [];
      wiredHandles.filter((candidate) => candidate.node.id !== handle.node.id).forEach((candidate) => {
        if (!visited.has(candidate.key)) queue.push(candidate);
      });
      handles.filter((candidate) => candidate.node.id !== handle.node.id && (isInternalShort(current, candidate) || isFusePassThrough(current, candidate) || isSupplyInputPassThrough(current, candidate))).forEach((candidate) => {
        if (!visited.has(candidate.key)) queue.push(candidate);
      });
    }
    return handles.filter((candidate) => visited.has(candidate.key));
  };
  const signalReachableHandles = (handle) => reachableHandles(handle, (current, candidate) => isInternalShort(current, candidate) || isSignalPassThrough(current, candidate));
  return {
    nodes,
    edges,
    handles,
    nets,
    elementaryNets,
    fusedNets,
    componentLinkedNets,
    componentLinkedElementaryBasedNets,
    invalidWires,
    getHandle: (nodeId, handleId) => handleId ? handleByKey.get(keyOf(nodeId, handleId)) : void 0,
    getNetByHandle: (handle) => netByHandleKeyMap.get(handle.key),
    getElementaryNetByHandle: (handle) => elementaryNetByHandleKey.get(handle.key),
    getFusedNetByHandle: (handle) => fusedNetByHandleKey.get(handle.key),
    getComponentLinkedElementaryBasedNetByHandle: (handle) => componentLinkedElementaryBasedNetByHandleKey.get(handle.key),
    hasFunction,
    handlesWithFunction: (fn) => handles.filter((handle) => hasFunction(handle, fn)),
    connectedHandles: (handle) => {
      const net = netByHandleKeyMap.get(handle.key);
      return net ? net.handles.filter((candidate) => candidate.key !== handle.key) : [];
    },
    resolveVoltageOut,
    powerReachableHandles,
    externallyPowerReachableHandles,
    signalReachableHandles
  };
}
var describeHandle = (handle, options = {}) => {
  const pinLabel = handle.handle.name || handle.handle.hid;
  if (typeof options === "object" && options.includeComponent === false) return pinLabel;
  return `${getComponentDisplayName(handle.node.data, handle.node.id)}: ${pinLabel}`;
};

// src/check/normalizeDiagramCheckIssues.ts
var severityRank = {
  error: 3,
  warning: 2,
  info: 1
};
var fingerprintGroupKey = (issue2) => {
  const fingerprint = issue2.fingerprint;
  if (!fingerprint) return void 0;
  return `${fingerprint.scope}:${fingerprint.key}`;
};
var fullFingerprintKey = (issue2) => {
  const fingerprint = issue2.fingerprint;
  if (!fingerprint) return void 0;
  return `${fingerprint.scope}:${fingerprint.key}:${fingerprint.problem}`;
};
var targetKey = (issue2) => {
  if (!issue2.targets || issue2.targets.length === 0) return void 0;
  return issue2.targets.map((target) => `${target.type}:${target.id}:${target.handleId || ""}`).sort().join("|");
};
var fallbackDuplicateKey = (issue2) => fullFingerprintKey(issue2) || `${issue2.ruleId || ""}:${issue2.title}:${targetKey(issue2) || issue2.id}`;
var betterIssue = (candidate, current, order2) => {
  const candidateSeverity = severityRank[candidate.severity];
  const currentSeverity = severityRank[current.severity];
  if (candidateSeverity !== currentSeverity) return candidateSeverity > currentSeverity;
  const candidateSpecificity = candidate.specificity ?? 0;
  const currentSpecificity = current.specificity ?? 0;
  if (candidateSpecificity !== currentSpecificity) return candidateSpecificity > currentSpecificity;
  const candidatePriority = candidate.priority ?? Number.MAX_SAFE_INTEGER;
  const currentPriority = current.priority ?? Number.MAX_SAFE_INTEGER;
  if (candidatePriority !== currentPriority) return candidatePriority < currentPriority;
  return (order2.get(candidate) ?? 0) < (order2.get(current) ?? 0);
};
var suppresses = (candidate, other) => {
  const candidateFingerprint = candidate.fingerprint;
  const otherFingerprint = other.fingerprint;
  if (!candidateFingerprint || !otherFingerprint) return false;
  if (fingerprintGroupKey(candidate) !== fingerprintGroupKey(other)) return false;
  return candidate.suppresses?.includes(otherFingerprint.problem) || other.suppressedBy?.includes(candidateFingerprint.problem) || false;
};
var chooseBestDuplicates = (issues, order2, suppressedBy) => {
  const bestByKey = /* @__PURE__ */ new Map();
  const duplicateGroups = /* @__PURE__ */ new Map();
  issues.forEach((issue2) => {
    const key = fallbackDuplicateKey(issue2);
    duplicateGroups.set(key, [...duplicateGroups.get(key) || [], issue2]);
    const current = bestByKey.get(key);
    if (!current || betterIssue(issue2, current, order2)) {
      bestByKey.set(key, issue2);
    }
  });
  duplicateGroups.forEach((duplicates, key) => {
    const winner = bestByKey.get(key);
    if (!winner) return;
    duplicates.filter((issue2) => issue2 !== winner).forEach((issue2) => {
      suppressedBy.set(issue2, /* @__PURE__ */ new Set([...suppressedBy.get(issue2) || [], winner.id]));
    });
  });
  return Array.from(bestByKey.values());
};
var withSuppressionMarkers = (issues, suppressedBy) => issues.map((issue2) => {
  const suppressedByIssueIds = Array.from(suppressedBy.get(issue2) || []);
  return {
    ...issue2,
    suppressed: suppressedByIssueIds.length > 0,
    suppressedByIssueIds: suppressedByIssueIds.length > 0 ? suppressedByIssueIds : void 0
  };
});
var normalizeDiagramCheckIssues = (issues, options = {}) => {
  const order2 = new Map(issues.map((issue2, index) => [issue2, index]));
  const visible = new Set(issues);
  const suppressedBy = /* @__PURE__ */ new Map();
  issues.forEach((candidate) => {
    issues.forEach((other) => {
      if (candidate === other || !visible.has(other)) return;
      if (suppresses(candidate, other)) {
        visible.delete(other);
        suppressedBy.set(other, /* @__PURE__ */ new Set([...suppressedBy.get(other) || [], candidate.id]));
      }
    });
  });
  const visibleIssues = chooseBestDuplicates(Array.from(visible), order2, suppressedBy);
  if (options.includeSuppressed) {
    return withSuppressionMarkers(issues, suppressedBy).sort((a, b) => {
      const aSuppressed = a.suppressed ? 1 : 0;
      const bSuppressed = b.suppressed ? 1 : 0;
      if (aSuppressed !== bSuppressed) return aSuppressed - bSuppressed;
      const severityDiff = severityRank[b.severity] - severityRank[a.severity];
      if (severityDiff !== 0) return severityDiff;
      const priorityDiff = (a.priority ?? Number.MAX_SAFE_INTEGER) - (b.priority ?? Number.MAX_SAFE_INTEGER);
      if (priorityDiff !== 0) return priorityDiff;
      return (order2.get(a) ?? 0) - (order2.get(b) ?? 0);
    });
  }
  return visibleIssues.sort((a, b) => {
    const severityDiff = severityRank[b.severity] - severityRank[a.severity];
    if (severityDiff !== 0) return severityDiff;
    const priorityDiff = (a.priority ?? Number.MAX_SAFE_INTEGER) - (b.priority ?? Number.MAX_SAFE_INTEGER);
    if (priorityDiff !== 0) return priorityDiff;
    return (order2.get(a) ?? 0) - (order2.get(b) ?? 0);
  });
};

// src/utils/wireLabel.ts
var allNodeHandles = (node) => [
  ...node.data.handles || [],
  ...node.data.repeatedHandleArray || []
];
var readableWireEndpointLabel = (node, nodeId, handleId) => {
  const component = node ? getComponentDisplayName(node.data, node.id) : nodeId;
  if (node?.data.technicalID === "SolderJoint") return component;
  const handle = node && handleId ? allNodeHandles(node).find((candidate) => candidate.hid === handleId) : void 0;
  const pin = handle?.name || handleId || nodeId;
  return `${component}: ${pin}`;
};
var readableWireLabel = (edge, nodes = []) => {
  const nodeById = new Map(Array.from(nodes, (node) => [node.id, node]));
  return [
    readableWireEndpointLabel(nodeById.get(edge.source), edge.source, edge.sourceHandle),
    readableWireEndpointLabel(nodeById.get(edge.target), edge.target, edge.targetHandle)
  ].join(" -> ");
};

// src/check/componentSpecificRules.ts
var COMPONENT_RULE_ID = "component-rules";
var checkText = (key, values) => String(i18n_default.t(`sidebar.check.${key}`, { ns: "main", ...values }));
var issueText = (issueKey, field, values) => checkText(`rules.${COMPONENT_RULE_ID}.issues.${issueKey}.${field}`, values);
var componentName = (node) => getComponentDisplayName(node.data, node.id);
var describeComponentHandle = (handle) => describeHandle(handle, { includeComponent: false });
var nodeTarget = (node) => ({
  type: "node",
  id: node.id,
  label: componentName(node)
});
var edgeTarget = (edge, nodes = []) => ({
  type: "edge",
  id: edge.id,
  label: readableWireLabel(edge, nodes)
});
var handleTargets = (handle) => [
  nodeTarget(handle.node),
  ...handle.connectedEdges.map((edge) => edgeTarget(edge, [handle.node]))
];
var netTargets = (net) => {
  const nodes = new Map(net.handles.map((handle) => [handle.node.id, nodeTarget(handle.node)]));
  const netNodes = net.handles.map((handle) => handle.node);
  const edges = new Map(net.edges.map((edge) => [edge.id, edgeTarget(edge, netNodes)]));
  return [...nodes.values(), ...edges.values()];
};
var uniqueTargets = (targets) => {
  const targetsByKey = /* @__PURE__ */ new Map();
  targets.forEach((target) => {
    targetsByKey.set(`${target.type}:${target.id}:${target.handleId || ""}`, target);
  });
  return Array.from(targetsByKey.values());
};
var translatedIssue = (issueKey, id, severity, values, targets, options) => ({
  id,
  ruleId: COMPONENT_RULE_ID,
  severity,
  priority: options?.priority,
  specificity: options?.specificity,
  fingerprint: options?.fingerprint,
  suppresses: options?.suppresses,
  suppressedBy: options?.suppressedBy,
  title: issueText(issueKey, "title", values),
  shortDescription: issueText(issueKey, "shortDescription", values),
  description: issueText(issueKey, "description", values),
  recommendation: issueText(issueKey, "recommendation", values),
  targets: targets ? uniqueTargets(targets) : void 0
});
var hasFunction2 = (handle, fn) => handle.functions.includes(fn);
var handlesByNode = (context) => {
  const byNode = /* @__PURE__ */ new Map();
  context.handles.forEach((handle) => {
    byNode.set(handle.node.id, [...byNode.get(handle.node.id) || [], handle]);
  });
  return byNode;
};
var nodeHandleMap = (handles) => new Map(handles.map((handle) => [handle.handle.hid, handle]));
var netHasOtherHandleWithFunction = (context, handle, fn) => context.getNetByHandle(handle)?.handles.some((candidate) => candidate.key !== handle.key && hasFunction2(candidate, fn)) || false;
var sn74Ahct125nOePinIsDrivenOrEnabled = (context, handle) => netHasOtherHandleWithFunction(context, handle, "dig_out") || netHasOtherHandleWithFunction(context, handle, "gnd");
var pinGroupIsUsed = (context, output) => output.connectedEdges.length > 0 && context.signalReachableHandles(output).some((candidate) => candidate.key !== output.key && hasFunction2(candidate, "dig_in"));
var isLedDataOrClockInput = (handle) => handle.node.data.group === "led" && (hasFunction2(handle, "dig_in") || hasFunction2(handle, "dig_clock_in"));
var sn74Ahct125nPinGroups = [
  { channel: "1", oe: "1OE", input: "1A", output: "1Y" },
  { channel: "2", oe: "2OE", input: "2A", output: "2Y" },
  { channel: "3", oe: "3OE", input: "3A", output: "3Y" },
  { channel: "4", oe: "4OE", input: "4A", output: "4Y" }
];
var checkSN74AHCT125NUsedChannelInputs = {
  id: "sn74ahct125n-used-channel-inputs",
  componentTechnicalIds: ["SN74AHCT125N"],
  check: (context) => {
    const issues = [];
    handlesByNode(context).forEach((nodeHandles) => {
      const node = nodeHandles[0]?.node;
      if (!node || node.data.technicalID !== "SN74AHCT125N") return;
      const handles = nodeHandleMap(nodeHandles);
      sn74Ahct125nPinGroups.forEach((group) => {
        const output = handles.get(group.output);
        const input = handles.get(group.input);
        const oe = handles.get(group.oe);
        if (!output || !input || !oe || !pinGroupIsUsed(context, output)) return;
        const missingHandles = [
          ...!netHasOtherHandleWithFunction(context, input, "dig_out") ? [input] : [],
          ...!sn74Ahct125nOePinIsDrivenOrEnabled(context, oe) ? [oe] : []
        ];
        if (missingHandles.length === 0) return;
        const outputNet = context.getNetByHandle(output);
        const missingNetTargets = missingHandles.map((handle) => context.getNetByHandle(handle)).filter((net) => Boolean(net)).flatMap(netTargets);
        issues.push(translatedIssue(
          "sn74Ahct125nUsedChannelInputMissing",
          `component-sn74ahct125n-used-channel-input-missing-${node.id}-${group.channel}`,
          "error",
          {
            component: componentName(node),
            channel: group.channel,
            output: describeComponentHandle(output),
            handles: missingHandles.map(describeComponentHandle).join(", ")
          },
          [
            nodeTarget(node),
            ...handleTargets(output),
            ...missingHandles.flatMap(handleTargets),
            ...outputNet ? netTargets(outputNet) : [],
            ...missingNetTargets
          ],
          {
            priority: 38,
            specificity: 100,
            fingerprint: {
              scope: "component",
              key: `${node.id}:${group.channel}`,
              problem: "sn74ahct125n-used-channel-input-missing"
            },
            suppresses: [
              "digital-sink-without-source",
              "multiple-digital-sources",
              "digital-signal-voltage-mismatch"
            ]
          }
        ));
      });
    });
    return issues;
  }
};
var checkSN74AHCT125NDirectLedOutputMissingSeriesResistor = {
  id: "sn74ahct125n-direct-led-output-series-resistor",
  componentTechnicalIds: ["SN74AHCT125N"],
  check: (context) => {
    const issues = [];
    handlesByNode(context).forEach((nodeHandles) => {
      const node = nodeHandles[0]?.node;
      if (!node || node.data.technicalID !== "SN74AHCT125N") return;
      nodeHandles.filter((output) => hasFunction2(output, "dig_out") && output.connectedEdges.length > 0).forEach((output) => {
        const elementaryNet = context.getElementaryNetByHandle(output);
        if (!elementaryNet) return;
        elementaryNet.handles.filter((candidate) => candidate.key !== output.key).filter(isLedDataOrClockInput).forEach((ledInput) => {
          issues.push(translatedIssue(
            "sn74Ahct125nDirectLedOutputMissingSeriesResistor",
            `component-sn74ahct125n-direct-led-output-missing-series-resistor-${output.key}-${ledInput.key}`,
            "warning",
            {
              output: describeComponentHandle(output),
              input: describeComponentHandle(ledInput),
              led: componentName(ledInput.node)
            },
            [
              nodeTarget(node),
              ...handleTargets(output),
              ...handleTargets(ledInput),
              ...netTargets(elementaryNet)
            ],
            {
              priority: 72,
              specificity: 80,
              fingerprint: {
                scope: "handle",
                key: `${output.key}:${ledInput.key}`,
                problem: "sn74ahct125n-direct-led-output-missing-series-resistor"
              }
            }
          ));
        });
      });
    });
    return issues;
  }
};
var componentSpecificRules = [
  checkSN74AHCT125NUsedChannelInputs,
  checkSN74AHCT125NDirectLedOutputMissingSeriesResistor
];
var runComponentSpecificRules = (context) => componentSpecificRules.flatMap((rule) => rule.check(context));

// src/check/wireProtection.ts
var AMPACITY_TOLERANCE_A = 0.01;
var CROSSSECTION_TOLERANCE_MM2 = 1e-4;
var ENABLE_CONNECTOR_GROUND_BACKBONE_CHECK = true;
var ENABLE_COMPONENT_GROUND_CROSSSECTION_CHECK = true;
var checkText2 = (key, values) => String(i18n_default.t(`sidebar.check.${key}`, { ns: "main", ...values }));
var issueText2 = (issueKey, field, values) => checkText2(`rules.network-rules.issues.${issueKey}.${field}`, values);
var componentName2 = (node) => getComponentDisplayName(node.data, node.id);
var nodeTarget2 = (node) => ({
  type: "node",
  id: node.id,
  label: componentName2(node)
});
var edgeTarget2 = (edge, nodes = []) => ({
  type: "edge",
  id: edge.id,
  label: readableWireLabel(edge, nodes)
});
var handleNodeTarget = (handle) => ({
  ...nodeTarget2(handle.node),
  handleId: handle.handle.hid
});
var issueOptions = (scope, key, problem, specificity, priority) => ({
  priority,
  specificity,
  fingerprint: {
    scope,
    key,
    problem
  }
});
var translatedIssue2 = (issueKey, id, severity, values, targets, options) => ({
  id,
  ruleId: "network-rules",
  severity,
  ...options,
  title: issueText2(issueKey, "title", values),
  shortDescription: issueText2(issueKey, "shortDescription", values),
  description: issueText2(issueKey, "description", values),
  recommendation: issueText2(issueKey, "recommendation", values),
  targets
});
var hasFunction3 = (handle, fn) => handle.functions.includes(fn);
var hasAnyFunction = (handle, functions) => functions.some((fn) => hasFunction3(handle, fn));
var isPureConnector = (node) => ["SolderJoint", "WAGO_2X", "WAGO_3X", "WAGO_5X"].includes(node.data.technicalID);
var getNodeFieldNumber = (node, technicalId) => {
  const inputValue = node.data.inputFields?.find((field) => field.technicalID === technicalId || field.technicalID === technicalId)?.value;
  if (typeof inputValue === "number" && Number.isFinite(inputValue)) return inputValue;
  const selectValue = node.data.selectFields?.find((field) => field.technicalID === technicalId)?.selectedValue;
  return typeof selectValue === "number" && Number.isFinite(selectValue) ? selectValue : void 0;
};
var resolveFuseNominalCurrentA = (node, connection) => {
  if (typeof connection.nominalCurrent === "number" && connection.nominalCurrent > 0) {
    return connection.nominalCurrent;
  }
  const fieldId = connection.nominalCurrentField || connection.fuseId;
  if (!fieldId) return void 0;
  const inputValue = node.data.inputFields?.find((field) => field.technicalID === fieldId)?.value;
  if (typeof inputValue === "number" && inputValue > 0) return inputValue;
  const selectValue = node.data.selectFields?.find((field) => field.technicalID === fieldId)?.selectedValue;
  return typeof selectValue === "number" && selectValue > 0 ? selectValue : void 0;
};
var netHasSupplyClassification = (net) => Boolean(net && (net.classifications.includes("suppl_net_type") || net.classifications.includes("usb_net_type")));
var netHasGroundClassification = (net) => Boolean(net && net.classifications.includes("gnd_net_type"));
var edgeNetLookup = (nets) => {
  const byEdgeId = /* @__PURE__ */ new Map();
  nets.forEach((net) => {
    net.edges.forEach((edge) => byEdgeId.set(edge.id, net));
  });
  return byEdgeId;
};
var endpointsForEdge = (context, edge) => {
  const source = context.getHandle(edge.source, edge.sourceHandle);
  const target = context.getHandle(edge.target, edge.targetHandle);
  return [source, target].filter((handle) => Boolean(handle));
};
var otherEndpoint = (context, edge, handle) => endpointsForEdge(context, edge).find((candidate) => candidate.key !== handle.key);
var evaluatedWire = (edge, settings) => {
  const result = wireAmpacityA(
    edge.data?.physCrosssection,
    edge.data?.physCrosssectionUnit,
    settings.installation,
    settings.ambientTempC,
    edge.data?.physType
  );
  return result.ok ? {
    edge,
    ampacityA: result.ampacityA,
    crosssectionMm2: result.crosssectionMm2
  } : void 0;
};
var formatLocalizedFixed = (value, fractionDigits) => new Intl.NumberFormat(i18n_default.resolvedLanguage || i18n_default.language, {
  minimumFractionDigits: fractionDigits,
  maximumFractionDigits: fractionDigits
}).format(value);
var formatAmp = (value) => formatLocalizedFixed(value, 2);
var formatMm2 = (value) => String(Number(value.toFixed(3)));
var addDirectSourceEdge = (edge, source, edgeNetById, discovery, options) => {
  const net = edgeNetById.get(edge.id);
  if (!options.isRelevantNet(net) || !net) return;
  discovery.directSourceEdgeIds.add(edge.id);
  if (options.isGroundSourceEdge) {
    discovery.directGroundSourceEdgeIds.add(edge.id);
  }
  discovery.directSourceEdgeRequiredA.set(
    edge.id,
    Math.max(discovery.directSourceEdgeRequiredA.get(edge.id) || 0, source.requiredCurrentA)
  );
  discovery.directSourceNetRequiredA.set(
    net.id,
    Math.max(discovery.directSourceNetRequiredA.get(net.id) || 0, source.requiredCurrentA)
  );
  if (options.addSourceNetLimit !== false) {
    discovery.sourceNetLimits.set(net.id, [...discovery.sourceNetLimits.get(net.id) || [], source]);
  }
};
var markSupplyConnectorSourceArea = (context, sourceHandle, source, edgeNetById, discovery) => {
  const visitedHandles = /* @__PURE__ */ new Set();
  const queue = [sourceHandle];
  while (queue.length > 0) {
    const current = queue.shift();
    if (!current || visitedHandles.has(current.key)) continue;
    visitedHandles.add(current.key);
    current.connectedEdges.forEach((edge) => {
      const net = edgeNetById.get(edge.id);
      if (!netHasSupplyClassification(net)) return;
      addDirectSourceEdge(edge, source, edgeNetById, discovery, {
        isRelevantNet: netHasSupplyClassification
      });
      const other = otherEndpoint(context, edge, current);
      if (!other || !isPureConnector(other.node)) return;
      context.handles.filter((handle) => handle.node.id === other.node.id).forEach((handle) => {
        if (!visitedHandles.has(handle.key)) queue.push(handle);
      });
    });
  }
};
var discoverSources = (context, supplyEdgeNetById, groundEdgeNetById) => {
  const discovery = {
    directSourceEdgeIds: /* @__PURE__ */ new Set(),
    directGroundSourceEdgeIds: /* @__PURE__ */ new Set(),
    directSourceEdgeRequiredA: /* @__PURE__ */ new Map(),
    directSourceNetRequiredA: /* @__PURE__ */ new Map(),
    sourceNetLimits: /* @__PURE__ */ new Map()
  };
  context.nodes.forEach((node) => {
    const sourceCurrentA = getNodeFieldNumber(node, "source_current");
    if (sourceCurrentA === void 0 || sourceCurrentA <= 0) return;
    const source = {
      nodeId: node.id,
      sourceCurrentA,
      requiredCurrentA: 1.25 * sourceCurrentA
    };
    const sourceHandles = context.handles.filter((handle) => handle.node.id === node.id);
    sourceHandles.filter((handle) => hasAnyFunction(handle, ["suppl_out", "usb_power_out"])).forEach((handle) => markSupplyConnectorSourceArea(context, handle, source, supplyEdgeNetById, discovery));
    sourceHandles.filter((handle) => hasFunction3(handle, "gnd")).forEach((handle) => {
      handle.connectedEdges.forEach((edge) => addDirectSourceEdge(edge, source, groundEdgeNetById, discovery, {
        isRelevantNet: netHasGroundClassification,
        addSourceNetLimit: false,
        isGroundSourceEdge: true
      }));
    });
  });
  return discovery;
};
var fuseBoundaries = (context) => context.nodes.flatMap((node) => (node.data.internalConnections || []).filter((connection) => connection.kind === "fuse").flatMap((connection) => {
  const fromHandle = context.getHandle(node.id, connection.fromHandle);
  const toHandle = context.getHandle(node.id, connection.toHandle);
  if (!fromHandle || !toHandle) return [];
  const fromNet = context.getComponentLinkedElementaryBasedNetByHandle(fromHandle);
  const toNet = context.getComponentLinkedElementaryBasedNetByHandle(toHandle);
  if (!fromNet || !toNet || fromNet.id === toNet.id) return [];
  return [{
    nodeId: node.id,
    fromHandleId: connection.fromHandle,
    toHandleId: connection.toHandle,
    fromNetId: fromNet.id,
    toNetId: toNet.id,
    nominalCurrentA: resolveFuseNominalCurrentA(node, connection)
  }];
}));
var fuseGraph = (boundaries) => {
  const graph = /* @__PURE__ */ new Map();
  boundaries.forEach((fuse) => {
    graph.set(fuse.fromNetId, [...graph.get(fuse.fromNetId) || [], { nextNetId: fuse.toNetId, fuse }]);
    graph.set(fuse.toNetId, [...graph.get(fuse.toNetId) || [], { nextNetId: fuse.fromNetId, fuse }]);
  });
  return graph;
};
var hasUnsafePathToSourceForAmpacity = (startNetId, ampacityA, graph, sourceNetIds) => {
  const queue = [{ netId: startNetId, protectedOnPath: false, undecidable: false }];
  const visited = /* @__PURE__ */ new Set();
  while (queue.length > 0) {
    const current = queue.shift();
    if (!current) continue;
    const key = `${current.netId}:${current.protectedOnPath}:${current.undecidable}`;
    if (visited.has(key)) continue;
    visited.add(key);
    if (sourceNetIds.has(current.netId)) {
      if (!current.protectedOnPath && !current.undecidable) return true;
      continue;
    }
    (graph.get(current.netId) || []).forEach(({ nextNetId, fuse }) => {
      if (fuse.nominalCurrentA === void 0) {
        queue.push({ netId: nextNetId, protectedOnPath: current.protectedOnPath, undecidable: true });
        return;
      }
      queue.push({
        netId: nextNetId,
        protectedOnPath: current.protectedOnPath || fuse.nominalCurrentA <= ampacityA + AMPACITY_TOLERANCE_A,
        undecidable: current.undecidable
      });
    });
  }
  return false;
};
var hasUnsafePathToSourceForLimit = (startNetId, limitA, graph, sourceNetLimits) => {
  const queue = [{ netId: startNetId, protectedOnPath: false, undecidable: false }];
  const visited = /* @__PURE__ */ new Set();
  while (queue.length > 0) {
    const current = queue.shift();
    if (!current) continue;
    const key = `${current.netId}:${current.protectedOnPath}:${current.undecidable}`;
    if (visited.has(key)) continue;
    visited.add(key);
    const limits = sourceNetLimits.get(current.netId) || [];
    if (limits.length > 0) {
      if (!current.protectedOnPath && !current.undecidable && limits.some((source) => limitA + AMPACITY_TOLERANCE_A < source.requiredCurrentA)) {
        return true;
      }
      continue;
    }
    (graph.get(current.netId) || []).forEach(({ nextNetId, fuse }) => {
      if (fuse.nominalCurrentA === void 0) {
        queue.push({ netId: nextNetId, protectedOnPath: current.protectedOnPath, undecidable: true });
        return;
      }
      queue.push({
        netId: nextNetId,
        protectedOnPath: current.protectedOnPath || fuse.nominalCurrentA <= limitA + AMPACITY_TOLERANCE_A,
        undecidable: current.undecidable
      });
    });
  }
  return false;
};
var checkSourceAndSupplyProtection = (context, settings, discovery, graph) => {
  const issues = [];
  const sourceNetIds = new Set(discovery.sourceNetLimits.keys());
  const issueEdgeKeys = /* @__PURE__ */ new Set();
  discovery.directSourceEdgeIds.forEach((edgeId) => {
    const edge = context.edges.find((candidate) => candidate.id === edgeId);
    const evaluated = edge ? evaluatedWire(edge, settings) : void 0;
    const requiredA = discovery.directSourceEdgeRequiredA.get(edgeId);
    if (!edge || !evaluated || requiredA === void 0) return;
    if (evaluated.ampacityA + AMPACITY_TOLERANCE_A >= requiredA) return;
    const key = `source:${edge.id}`;
    if (issueEdgeKeys.has(key)) return;
    issueEdgeKeys.add(key);
    const isGroundSourceEdge = discovery.directGroundSourceEdgeIds.has(edge.id);
    issues.push(translatedIssue2(
      isGroundSourceEdge ? "sourceGroundWireCrossSectionTooSmall" : "sourceWireCrossSectionTooSmall",
      `source-wire-cross-section-too-small-${edge.id}`,
      isGroundSourceEdge ? "warning" : "error",
      { ampacity: formatAmp(evaluated.ampacityA), required: formatAmp(requiredA) },
      [edgeTarget2(edge)],
      issueOptions(
        "edge",
        edge.id,
        isGroundSourceEdge ? "source-ground-wire-cross-section-too-small" : "source-wire-cross-section-too-small",
        85,
        25
      )
    ));
  });
  context.componentLinkedElementaryBasedNets.filter((net) => net.classifications.includes("suppl_net_type")).forEach((net) => {
    const directRequiredA = discovery.directSourceNetRequiredA.get(net.id);
    if (directRequiredA !== void 0) {
      net.edges.filter((edge) => !discovery.directSourceEdgeIds.has(edge.id)).forEach((edge) => {
        const evaluated = evaluatedWire(edge, settings);
        if (!evaluated || evaluated.ampacityA + AMPACITY_TOLERANCE_A >= directRequiredA) return;
        issues.push(translatedIssue2(
          "unfusedSupplyWireCrossSectionTooSmall",
          `unfused-supply-wire-cross-section-too-small-${edge.id}`,
          "error",
          { ampacity: formatAmp(evaluated.ampacityA), required: formatAmp(directRequiredA) },
          [edgeTarget2(edge)],
          issueOptions("edge", edge.id, "unfused-supply-wire-cross-section-too-small", 82, 28)
        ));
      });
      return;
    }
    net.edges.forEach((edge) => {
      const evaluated = evaluatedWire(edge, settings);
      if (!evaluated) return;
      if (!hasUnsafePathToSourceForAmpacity(net.id, evaluated.ampacityA, graph, sourceNetIds)) return;
      issues.push(translatedIssue2(
        "fusedSupplyWireCrossSectionTooSmall",
        `fused-supply-wire-cross-section-too-small-${edge.id}`,
        "error",
        { ampacity: formatAmp(evaluated.ampacityA) },
        [edgeTarget2(edge)],
        issueOptions("edge", edge.id, "fused-supply-wire-cross-section-too-small", 82, 29)
      ));
    });
  });
  return issues;
};
var isDigitalLedStrip = (node) => node.data.group === "led" && [...node.data.handles || [], ...node.data.repeatedHandleArray || []].some((handle) => handle.functions?.some((fn) => [
  "dig_in",
  "dig_out",
  "dig_clock_in",
  "dig_clock_out",
  "dig_backup_in",
  "dig_backup_out"
].includes(fn)) || false);
var checkLedSupplyInputs = (context, discovery, graph) => context.handles.filter((handle) => isDigitalLedStrip(handle.node)).filter((handle) => hasFunction3(handle, "suppl_in")).filter((handle) => typeof handle.handle.Imax === "number" && handle.handle.Imax > 0).flatMap((handle) => {
  const net = context.getComponentLinkedElementaryBasedNetByHandle(handle);
  const limitA = handle.handle.Imax;
  if (!net || limitA === void 0) return [];
  if (!hasUnsafePathToSourceForLimit(net.id, limitA, graph, discovery.sourceNetLimits)) return [];
  return [translatedIssue2(
    "ledSupplyInputNotAdequatelyProtected",
    `led-supply-input-not-adequately-protected-${handle.key}`,
    "error",
    { input: describeHandle(handle), limit: formatAmp(limitA) },
    [handleNodeTarget(handle), ...handle.connectedEdges.map((edge) => edgeTarget2(edge, [handle.node]))],
    issueOptions("handle", handle.key, "led-supply-input-not-adequately-protected", 86, 27)
  )];
});
var edgeCrosssectionMm2 = (edge, settings) => evaluatedWire(edge, settings)?.crosssectionMm2;
var maxRelatedSupplyCrosssectionMm2 = (context, handlesById, gndHandle, settings) => {
  const relatedHandleIds = gndHandle.handle.relatedToHandle || [];
  if (relatedHandleIds.length === 0) return void 0;
  const relatedSupplyCrosssections = relatedHandleIds.flatMap((handleId) => {
    const relatedHandle = handlesById.get(handleId);
    if (!relatedHandle || !context.getNetByHandle(relatedHandle)?.classifications.includes("suppl_net_type")) {
      return [];
    }
    return relatedHandle.connectedEdges.map((edge) => edgeCrosssectionMm2(edge, settings)).filter((value) => value !== void 0);
  });
  const maxCrosssectionMm2 = Math.max(0, ...relatedSupplyCrosssections);
  return maxCrosssectionMm2 > 0 ? maxCrosssectionMm2 : void 0;
};
var checkComponentGroundCrosssections = (context, settings) => {
  if (!ENABLE_COMPONENT_GROUND_CROSSSECTION_CHECK) return [];
  return context.nodes.filter((node) => !isPureConnector(node)).filter((node) => node.data.group !== "led").flatMap((node) => {
    const handles = context.handles.filter((handle) => handle.node.id === node.id);
    const handlesById = new Map(handles.map((handle) => [handle.handle.hid, handle]));
    return handles.filter((handle) => hasFunction3(handle, "gnd")).flatMap((handle) => {
      const maxSupplyMm2 = maxRelatedSupplyCrosssectionMm2(context, handlesById, handle, settings);
      if (maxSupplyMm2 === void 0) return [];
      return handle.connectedEdges.map((edge) => ({ handle, edge, maxSupplyMm2 }));
    }).filter(({ handle }) => context.getNetByHandle(handle)?.classifications.includes("gnd_net_type")).flatMap(({ handle, edge, maxSupplyMm2 }) => {
      const crosssectionMm2 = edgeCrosssectionMm2(edge, settings);
      if (crosssectionMm2 === void 0 || crosssectionMm2 + CROSSSECTION_TOLERANCE_MM2 >= maxSupplyMm2) return [];
      return [translatedIssue2(
        "componentGroundWireCrossSectionSmallerThanSupply",
        `component-ground-wire-cross-section-smaller-than-supply-${edge.id}-${node.id}`,
        "warning",
        { crosssection: formatMm2(crosssectionMm2), required: formatMm2(maxSupplyMm2) },
        [nodeTarget2(node), edgeTarget2(edge, [node]), handleNodeTarget(handle)],
        issueOptions("edge", edge.id, "component-ground-wire-cross-section-smaller-than-supply", 60, 100)
      )];
    });
  });
};
var ledConnectionArea = (handleId) => {
  if (handleId.endsWith("_start")) return "start";
  if (handleId.endsWith("_end")) return "end";
  const middleMatch = handleId.match(/_middle_(\d+)$/);
  return middleMatch ? `middle_${middleMatch[1]}` : void 0;
};
var ledAreaPosition = (area) => {
  if (area === "start") return 0;
  if (area === "end") return Number.MAX_SAFE_INTEGER;
  const middleMatch = area.match(/^middle_(\d+)$/);
  return middleMatch ? Number(middleMatch[1]) : void 0;
};
var nearestSupplyReference = (area, supplies) => {
  if (!area || supplies.size === 0) return void 0;
  const sameArea = supplies.get(area);
  if (sameArea !== void 0) return sameArea;
  const position = ledAreaPosition(area);
  if (position === void 0) return void 0;
  let bestDistance = Number.POSITIVE_INFINITY;
  let bestCrosssectionMm2 = 0;
  supplies.forEach((crosssectionMm2, supplyArea) => {
    const supplyPosition = ledAreaPosition(supplyArea);
    if (supplyPosition === void 0) return;
    const distance = Math.abs(supplyPosition - position);
    if (distance < bestDistance) {
      bestDistance = distance;
      bestCrosssectionMm2 = crosssectionMm2;
      return;
    }
    if (distance === bestDistance) {
      bestCrosssectionMm2 = Math.max(bestCrosssectionMm2, crosssectionMm2);
    }
  });
  return bestCrosssectionMm2 > 0 ? bestCrosssectionMm2 : void 0;
};
var checkLedGroundCrosssections = (context, settings) => context.nodes.filter((node) => node.data.group === "led").flatMap((node) => {
  const handles = context.handles.filter((handle) => handle.node.id === node.id);
  const supplies = /* @__PURE__ */ new Map();
  handles.filter((handle) => hasFunction3(handle, "suppl_in")).forEach((handle) => {
    const area = ledConnectionArea(handle.handle.hid);
    if (!area || !context.getNetByHandle(handle)?.classifications.includes("suppl_net_type")) return;
    const maxCrosssectionMm2 = Math.max(
      0,
      ...handle.connectedEdges.map((edge) => edgeCrosssectionMm2(edge, settings)).filter((value) => value !== void 0)
    );
    if (maxCrosssectionMm2 > 0) {
      supplies.set(area, Math.max(supplies.get(area) || 0, maxCrosssectionMm2));
    }
  });
  return handles.filter((handle) => hasFunction3(handle, "gnd")).flatMap((handle) => {
    const referenceMm2 = nearestSupplyReference(ledConnectionArea(handle.handle.hid), supplies);
    if (referenceMm2 === void 0) return [];
    return handle.connectedEdges.flatMap((edge) => {
      if (!context.getNetByHandle(handle)?.classifications.includes("gnd_net_type")) return [];
      const crosssectionMm2 = edgeCrosssectionMm2(edge, settings);
      if (crosssectionMm2 === void 0 || crosssectionMm2 + CROSSSECTION_TOLERANCE_MM2 >= referenceMm2) return [];
      return [translatedIssue2(
        "ledGroundWireCrossSectionSmallerThanSupply",
        `led-ground-wire-cross-section-smaller-than-supply-${edge.id}-${handle.key}`,
        "warning",
        { crosssection: formatMm2(crosssectionMm2), required: formatMm2(referenceMm2) },
        [nodeTarget2(node), edgeTarget2(edge, [node]), handleNodeTarget(handle)],
        issueOptions("edge", edge.id, "led-ground-wire-cross-section-smaller-than-supply", 60, 101)
      )];
    });
  });
});
var checkConnectorGroundBackbone = (context, settings, directSourceEdgeIds) => {
  if (!ENABLE_CONNECTOR_GROUND_BACKBONE_CHECK) return [];
  const issues = [];
  const connectorRequirements = /* @__PURE__ */ new Map();
  const connectorEdges = /* @__PURE__ */ new Map();
  context.edges.forEach((edge) => {
    const endpoints = endpointsForEdge(context, edge);
    if (endpoints.length !== 2) return;
    if (!endpoints.some((handle) => context.getNetByHandle(handle)?.classifications.includes("gnd_net_type"))) return;
    const [a, b] = endpoints;
    const aConnector = isPureConnector(a.node);
    const bConnector = isPureConnector(b.node);
    const crosssectionMm2 = edgeCrosssectionMm2(edge, settings);
    if (crosssectionMm2 === void 0) return;
    if (aConnector && bConnector) {
      connectorEdges.set(a.node.id, [...connectorEdges.get(a.node.id) || [], { otherConnectorId: b.node.id, edge }]);
      connectorEdges.set(b.node.id, [...connectorEdges.get(b.node.id) || [], { otherConnectorId: a.node.id, edge }]);
      return;
    }
    if (directSourceEdgeIds.has(edge.id)) return;
    if (aConnector && !bConnector) {
      connectorRequirements.set(a.node.id, Math.max(connectorRequirements.get(a.node.id) || 0, crosssectionMm2));
    }
    if (bConnector && !aConnector) {
      connectorRequirements.set(b.node.id, Math.max(connectorRequirements.get(b.node.id) || 0, crosssectionMm2));
    }
  });
  const queue = Array.from(connectorRequirements.entries()).map(([nodeId, requiredMm2]) => ({ nodeId, requiredMm2 }));
  const knownRequirements = new Map(connectorRequirements);
  const reportedEdges = /* @__PURE__ */ new Set();
  while (queue.length > 0) {
    const current = queue.shift();
    if (!current) continue;
    (connectorEdges.get(current.nodeId) || []).forEach(({ otherConnectorId, edge }) => {
      const crosssectionMm2 = edgeCrosssectionMm2(edge, settings);
      if (crosssectionMm2 === void 0) return;
      if (crosssectionMm2 + CROSSSECTION_TOLERANCE_MM2 < current.requiredMm2 && !reportedEdges.has(edge.id)) {
        reportedEdges.add(edge.id);
        issues.push(translatedIssue2(
          "connectorGroundWireCrossSectionSmallerThanBranch",
          `connector-ground-wire-cross-section-smaller-than-branch-${edge.id}`,
          "warning",
          { crosssection: formatMm2(crosssectionMm2), required: formatMm2(current.requiredMm2) },
          [edgeTarget2(edge)],
          issueOptions("edge", edge.id, "connector-ground-wire-cross-section-smaller-than-branch", 55, 115)
        ));
      }
      const nextRequiredMm2 = Math.max(current.requiredMm2, crosssectionMm2);
      if (nextRequiredMm2 <= (knownRequirements.get(otherConnectorId) || 0) + CROSSSECTION_TOLERANCE_MM2) return;
      knownRequirements.set(otherConnectorId, nextRequiredMm2);
      queue.push({ nodeId: otherConnectorId, requiredMm2: nextRequiredMm2 });
    });
  }
  return issues;
};
var checkWireProtectionRules = (context, settings) => {
  const edgeNetById = edgeNetLookup(context.componentLinkedElementaryBasedNets);
  const elementaryEdgeNetById = edgeNetLookup(context.elementaryNets);
  const sources = discoverSources(context, edgeNetById, elementaryEdgeNetById);
  const fuses = fuseGraph(fuseBoundaries(context));
  return [
    ...checkSourceAndSupplyProtection(context, settings, sources, fuses),
    ...checkLedSupplyInputs(context, sources, fuses),
    ...checkComponentGroundCrosssections(context, settings),
    ...checkLedGroundCrosssections(context, settings),
    ...checkConnectorGroundBackbone(context, settings, sources.directSourceEdgeIds)
  ];
};

// src/check/rules.ts
var checkText3 = (key, values) => String(i18n_default.t(`sidebar.check.${key}`, { ns: "main", ...values }));
var ruleText = (ruleId, field) => checkText3(`rules.${ruleId}.${field}`);
var issueText3 = (ruleId, issueKey, field, values) => checkText3(`rules.${ruleId}.issues.${issueKey}.${field}`, values);
var formatLocalizedFixed2 = (value, fractionDigits) => new Intl.NumberFormat(i18n_default.resolvedLanguage || i18n_default.language, {
  minimumFractionDigits: fractionDigits,
  maximumFractionDigits: fractionDigits
}).format(value);
var formatVoltage = (value) => formatLocalizedFixed2(value, 2);
var componentName3 = (node) => getComponentDisplayName(node.data, node.id);
var describeComponentHandle2 = (handle) => describeHandle(handle, { includeComponent: false });
var nodeTarget3 = (node) => ({
  type: "node",
  id: node.id,
  label: componentName3(node)
});
var edgeTarget3 = (edge, nodes = []) => ({
  type: "edge",
  id: edge.id,
  label: readableWireLabel(edge, nodes)
});
var handleTargets2 = (handle) => [
  nodeTarget3(handle.node),
  ...handle.connectedEdges.map((edge) => edgeTarget3(edge, [handle.node]))
];
var netTargets2 = (net) => {
  const nodes = new Map(net.handles.map((handle) => [handle.node.id, nodeTarget3(handle.node)]));
  const netNodes = net.handles.map((handle) => handle.node);
  const edges = new Map(net.edges.map((edge) => [edge.id, edgeTarget3(edge, netNodes)]));
  return [...nodes.values(), ...edges.values()];
};
var uniqueTargets2 = (targets) => {
  const targetsByKey = /* @__PURE__ */ new Map();
  targets.forEach((target) => {
    targetsByKey.set(`${target.type}:${target.id}:${target.handleId || ""}`, target);
  });
  return Array.from(targetsByKey.values());
};
var issue = (id, severity, title, shortDescription, description, recommendation, targets, ruleId = "network-rules", options) => ({
  id,
  ruleId,
  severity,
  priority: options?.priority,
  specificity: options?.specificity,
  fingerprint: options?.fingerprint,
  suppresses: options?.suppresses,
  suppressedBy: options?.suppressedBy,
  diagnosticOnly: options?.diagnosticOnly,
  title,
  shortDescription,
  description,
  recommendation,
  targets: targets ? uniqueTargets2(targets) : void 0
});
var translatedIssue3 = (ruleId, issueKey, id, severity, values, targets, options) => issue(
  id,
  severity,
  issueText3(ruleId, issueKey, "title", values),
  issueText3(ruleId, issueKey, "shortDescription", values),
  issueText3(ruleId, issueKey, "description", values),
  issueText3(ruleId, issueKey, "recommendation", values),
  targets,
  ruleId,
  options
);
var hasFunction4 = (handle, fn) => handle.functions.includes(fn);
var isTechnicalComponent = (node) => !["InfoNode", "LineBoxNode", "WireInfoNode"].includes(node.data.technicalID);
var isPassiveConnectorComponent = (node) => ["SolderJoint", "WAGO_2X", "WAGO_3X", "WAGO_5X"].includes(node.data.technicalID);
var diagramIssueOptions = (problem, specificity, priority, extra) => ({
  priority,
  specificity,
  fingerprint: {
    scope: "diagram",
    key: "diagram",
    problem
  },
  ...extra
});
var netIssueOptions = (net, problem, specificity, priority, extra) => ({
  priority,
  specificity,
  fingerprint: {
    scope: "net",
    key: net.id,
    problem
  },
  ...extra
});
var componentIssueOptions = (node, problem, specificity, priority, extra) => ({
  priority,
  specificity,
  fingerprint: {
    scope: "component",
    key: node.id,
    problem
  },
  ...extra
});
var handleIssueOptions = (handle, problem, specificity, priority, extra) => ({
  priority,
  specificity,
  fingerprint: {
    scope: "handle",
    key: handle.key,
    problem
  },
  ...extra
});
var edgeIssueOptions = (edge, problem, specificity, priority, extra) => ({
  priority,
  specificity,
  fingerprint: {
    scope: "edge",
    key: edge.id,
    problem
  },
  ...extra
});
var hasInputField2 = (handle, technicalId) => Boolean(technicalId && handle.node.data.inputFields?.some((field) => field.technicalID === technicalId));
var getDependencyInputHandle = (context, handle) => {
  const dependency = handle.handle.VoutDependency;
  if (!dependency) return void 0;
  const dependencyHandle = context.getHandle(handle.node.id, dependency);
  if (!dependencyHandle || !hasFunction4(dependencyHandle, "suppl_in")) return void 0;
  return dependencyHandle;
};
var getFusedInputHandle = (context, handle) => {
  const connection = handle.node.data.internalConnections?.find((candidate) => candidate.kind === "fuse" && (candidate.fromHandle === handle.handle.hid || candidate.toHandle === handle.handle.hid));
  if (!connection) return void 0;
  const counterpartHandleId = connection.fromHandle === handle.handle.hid ? connection.toHandle : connection.fromHandle;
  const counterpart = context.getHandle(handle.node.id, counterpartHandleId);
  return counterpart && hasFunction4(counterpart, "suppl_in") ? counterpart : void 0;
};
var isForwardedSupplyOutput = (context, handle) => Boolean(getDependencyInputHandle(context, handle) || getFusedInputHandle(context, handle));
var supplySourceKey = (context, handle) => {
  if (hasInputField2(handle, handle.handle.VoutDependency)) {
    return `${handle.node.id}:input-field:${handle.handle.VoutDependency}`;
  }
  if (typeof handle.handle.Vout === "number" && handle.handle.Vout > 0) {
    return `${handle.node.id}:fixed:${handle.handle.Vout}`;
  }
  const resolvedVoltage = context.resolveVoltageOut(handle);
  if (resolvedVoltage !== void 0) {
    return `${handle.node.id}:resolved:${resolvedVoltage}`;
  }
  return `${handle.node.id}:handle:${handle.handle.hid}`;
};
var independentSupplySources = (context, net) => {
  const sourcesByKey = /* @__PURE__ */ new Map();
  const outputHandles = net.sourceHandles.filter((handle) => hasFunction4(handle, "suppl_out")).filter((handle) => !isForwardedSupplyOutput(context, handle));
  const exclusiveOutputHandles = outputHandles.filter((handle) => !hasFunction4(handle, "suppl_in"));
  const sourceHandles = exclusiveOutputHandles.length > 0 ? exclusiveOutputHandles : outputHandles.slice(0, 1);
  sourceHandles.forEach((handle) => {
    const key = supplySourceKey(context, handle);
    sourcesByKey.set(key, [...sourcesByKey.get(key) || [], handle]);
  });
  return Array.from(sourcesByKey.entries()).map(([key, handles]) => ({ key, handles }));
};
var classificationLabel = (classification) => checkText3(`classificationLabels.${classification}`);
var signalLabel = (signalId) => checkText3(`signalLabels.${signalId}`);
var mainsInputLabel = (inputId) => checkText3(`mainsInputLabels.${inputId}`);
var analogLedColorLabel = (colorId) => checkText3(`analogLedColorLabels.${colorId}`);
var netHasAnyClassification = (net, classifications) => classifications.some((classification) => net.classifications.includes(classification));
var handleNetHasClassification = (context, handle, classification) => context.getNetByHandle(handle)?.classifications.includes(classification) || false;
var supplyInputHasExternalSource = (context, handle) => {
  const net = context.getNetByHandle(handle);
  if (!net?.classifications.includes("suppl_net_type")) return false;
  return net.handles.some((candidate) => candidate.node.id !== handle.node.id && hasFunction4(candidate, "suppl_out"));
};
var handlesByNode2 = (context) => {
  const byNode = /* @__PURE__ */ new Map();
  context.handles.forEach((handle) => {
    byNode.set(handle.node.id, [...byNode.get(handle.node.id) || [], handle]);
  });
  return byNode;
};
var lowVoltageOrSignalClassifications = [
  "gnd_net_type",
  "suppl_net_type",
  "digital_net_type",
  "pwm_net_type",
  "analog_net_type",
  "audio_net_type",
  "eth_net_type",
  "usb_net_type",
  "rs485_a_net_type",
  "rs485_b_net_type"
];
var activeOrSignalClassifications = [
  "L_net_type",
  "N_net_type",
  "suppl_net_type",
  "digital_net_type",
  "pwm_net_type",
  "analog_net_type",
  "audio_net_type",
  "eth_net_type",
  "usb_net_type",
  "rs485_a_net_type",
  "rs485_b_net_type"
];
var signalRuleDefinitions = [
  {
    id: "digital",
    label: "Digital",
    classification: "digital_net_type",
    sourceFunctions: ["dig_out", "dig_clock_out", "dig_backup_out"],
    sinkFunctions: ["dig_in", "dig_clock_in", "dig_backup_in"]
  },
  {
    id: "pwm",
    label: "PWM",
    classification: "pwm_net_type",
    sourceFunctions: ["pwm_out"],
    sinkFunctions: ["pwm_in_R", "pwm_in_G", "pwm_in_B", "pwm_in_W", "pwm_in_WW"]
  },
  {
    id: "analog",
    label: "Analog",
    classification: "analog_net_type",
    sourceFunctions: ["an_out"],
    sinkFunctions: ["an_in"]
  },
  {
    id: "audio",
    label: "Audio",
    classification: "audio_net_type",
    sourceFunctions: ["audio_out"],
    sinkFunctions: ["audio_in"]
  },
  {
    id: "usb",
    label: "USB",
    classification: "usb_net_type",
    sourceFunctions: ["usb_power_out"],
    sinkFunctions: ["usb_full"]
  }
];
var digitalSinkFunctions = ["dig_in", "dig_clock_in", "dig_backup_in"];
var digitalSourceFunctions = ["dig_out", "dig_clock_out", "dig_backup_out"];
var analogLedColorChannels = [
  { id: "red", fn: "pwm_in_R" },
  { id: "green", fn: "pwm_in_G" },
  { id: "blue", fn: "pwm_in_B" },
  { id: "white", fn: "pwm_in_W" },
  { id: "warmWhite", fn: "pwm_in_WW" }
];
var isDigitalSinkCapable = (handle) => digitalSinkFunctions.some((fn) => hasFunction4(handle, fn));
var isDigitalSink = isDigitalSinkCapable;
var isDigitalSourceCapable = (handle) => digitalSourceFunctions.some((fn) => hasFunction4(handle, fn));
var isDigitalSource = isDigitalSourceCapable;
var digitalSourceCapableHandlesForInput = (context, input) => context.signalReachableHandles(input).filter((candidate) => candidate.node.id !== input.node.id).filter(isDigitalSourceCapable);
var netHasDigitalSourceCapable = (context, net) => net.handles.some((handle) => isDigitalSourceCapable(handle) || digitalSourceCapableHandlesForInput(context, handle).length > 0);
var handleHasDigitalSourceCapableNet = (context, handle) => {
  const net = context.getNetByHandle(handle);
  return Boolean(net && netHasDigitalSourceCapable(context, net));
};
var isUsbFull = (handle) => hasFunction4(handle, "usb_full");
var usbPowerSources = (net) => handlesWithAnyFunction(net.handles, ["usb_power_out"]);
var usbPowerSinks = (net) => handlesWithAnyFunction(net.handles, ["usb_full"]);
var usbPowerPairInvalidReasons = (net) => {
  if (!net.classifications.includes("usb_net_type")) return [];
  const sources = usbPowerSources(net);
  const sinks = usbPowerSinks(net);
  const reasons = [];
  if (sources.length !== 1) {
    reasons.push(`expected exactly one USB power source, found ${sources.length}`);
  }
  if (sinks.length !== 1) {
    reasons.push(`expected exactly one USB sink, found ${sinks.length}`);
  }
  if (net.edges.length !== 1) {
    reasons.push(`expected exactly one visible USB wire, found ${net.edges.length}`);
  }
  if (net.handles.length !== sources.length + sinks.length) {
    reasons.push("USB power net contains passive or non-USB terminals");
  }
  if (net.classifications.some((classification) => classification !== "usb_net_type")) {
    reasons.push("USB power net is mixed with another net classification");
  }
  return reasons;
};
var isValidUsbPowerPairNet = (net) => Boolean(net && usbPowerPairInvalidReasons(net).length === 0);
var isInvalidUsbPowerPairNet = (net) => Boolean(net && net.classifications.includes("usb_net_type") && usbPowerPairInvalidReasons(net).length > 0);
var nodeHasValidUsbPowerConnection = (context, nodeId) => context.handles.filter((handle) => handle.node.id === nodeId).some((handle) => hasFunction4(handle, "usb_full") && isValidUsbPowerPairNet(context.getNetByHandle(handle)));
var nodeHasInvalidUsbPowerConnection = (context, nodeId) => context.handles.filter((handle) => handle.node.id === nodeId).some((handle) => hasFunction4(handle, "usb_full") && isInvalidUsbPowerPairNet(context.getNetByHandle(handle)));
var isPassiveSignalComponent = (handle) => ["Kerko", "Resistor"].includes(handle.node.data.technicalID);
var handlesWithAnyFunction = (handles, functions) => handles.filter((handle) => functions.some((fn) => hasFunction4(handle, fn)));
var hasSignalSourceCapability = (handle, definition) => definition.sourceFunctions.some((fn) => hasFunction4(handle, fn));
var hasSignalSinkCapability = (handle, definition) => definition.sinkFunctions.some((fn) => hasFunction4(handle, fn));
var isHardSignalSource = (handle, definition) => hasSignalSourceCapability(handle, definition) && !hasSignalSinkCapability(handle, definition);
var isHardSignalSink = (handle, definition) => hasSignalSinkCapability(handle, definition) && !hasSignalSourceCapability(handle, definition);
var uniqueHandles = (handles) => Array.from(new Map(handles.map((handle) => [handle.key, handle])).values());
var signalContextHandles = (context, net, definition) => {
  if (definition.id !== "digital") return net.handles;
  return uniqueHandles([
    ...net.handles,
    ...net.handles.flatMap((handle) => context.signalReachableHandles(handle))
  ]);
};
var effectiveSignalRolesForNet = (context, net, definition) => {
  const handles = signalContextHandles(context, net, definition);
  const hardSources = handles.filter((handle) => isHardSignalSource(handle, definition));
  const hardSinks = handles.filter((handle) => isHardSignalSink(handle, definition));
  const ambiguousHandles = handles.filter((handle) => hasSignalSourceCapability(handle, definition) && hasSignalSinkCapability(handle, definition));
  const roles = [
    ...hardSources.map((handle) => ({
      definition,
      direction: "source",
      handle,
      confidence: "hard",
      reason: "source capability without matching sink capability for this signal type"
    })),
    ...hardSinks.map((handle) => ({
      definition,
      direction: "sink",
      handle,
      confidence: "hard",
      reason: "sink capability without matching source capability for this signal type"
    }))
  ];
  if (hardSources.length > 0) {
    roles.push(...ambiguousHandles.map((handle) => ({
      definition,
      direction: "sink",
      handle,
      confidence: "inferred",
      reason: "inferred as sink because the signal context contains a hard source"
    })));
  } else if (hardSinks.length > 0) {
    roles.push(...ambiguousHandles.map((handle) => ({
      definition,
      direction: "source",
      handle,
      confidence: "inferred",
      reason: "inferred as source because the signal context contains a hard sink and no hard source"
    })));
  }
  const rolesByKey = /* @__PURE__ */ new Map();
  roles.forEach((role) => {
    rolesByKey.set(`${role.handle.key}:${role.definition.id}:${role.direction}`, role);
  });
  return Array.from(rolesByKey.values());
};
var effectiveSignalSourcesForNet = (context, net, definition) => effectiveSignalRolesForNet(context, net, definition).filter((role) => role.direction === "source").map((role) => role.handle);
var effectiveSignalSinksForNet = (context, net, definition) => effectiveSignalRolesForNet(context, net, definition).filter((role) => role.direction === "sink").map((role) => role.handle);
var hasResolvedRoleForOtherSignal = (context, net, handle, currentDefinition) => signalRuleDefinitions.filter((definition) => definition.id !== currentDefinition.id).some((definition) => {
  const roles = effectiveSignalRolesForNet(context, net, definition);
  const hasHandleRole = roles.some((role) => role.handle.key === handle.key);
  const hasSource = roles.some((role) => role.direction === "source");
  const hasSink = roles.some((role) => role.direction === "sink");
  return hasHandleRole && hasSource && hasSink;
});
var isFirstSinkDefinitionForHandle = (handle, definition) => {
  const firstSinkDefinition = signalRuleDefinitions.find((candidate) => hasSignalSinkCapability(handle, candidate));
  return firstSinkDefinition?.id === definition.id;
};
var voltageMatches = (sourceVoltage, target) => {
  if (sourceVoltage === void 0) return false;
  const min = target.voltageMin;
  const max = target.voltageMax;
  if (min === void 0 && max === void 0) return true;
  return (min === void 0 || sourceVoltage >= min) && (max === void 0 || sourceVoltage <= max);
};
var hasVoltageTolerance = (handle) => typeof handle.handle.tolVmin === "number" || typeof handle.handle.tolVmax === "number";
var voltageMatchesHandleTolerance = (sourceVoltage, target) => {
  if (sourceVoltage === void 0) return false;
  const min = target.handle.tolVmin;
  const max = target.handle.tolVmax;
  if (min === void 0 && max === void 0) return true;
  return (min === void 0 || sourceVoltage >= min) && (max === void 0 || sourceVoltage <= max);
};
var digitalBiasTargets = (reachableHandles) => reachableHandles.filter((handle) => isDigitalSink(handle) && !isPassiveSignalComponent(handle));
var hasReachableDigitalSource = (context, handle) => context.signalReachableHandles(handle).some(isDigitalSource);
var hasValidDigitalBias = (context, handle) => {
  const reachableHandles = context.signalReachableHandles(handle);
  const targets = digitalBiasTargets(reachableHandles);
  if (targets.length === 0) return false;
  if (reachableHandles.some((candidate) => hasFunction4(candidate, "gnd"))) {
    return targets.some((target) => voltageMatches(0, target));
  }
  return reachableHandles.filter((candidate) => hasFunction4(candidate, "suppl_out")).some((source) => {
    const sourceVoltage = context.resolveVoltageOut(source);
    return targets.some((target) => voltageMatches(sourceVoltage, target));
  });
};
var hasDigitalBiasConsumer = (context, net) => net.handles.some((handle) => hasValidDigitalBias(context, handle));
var digitalVoltageMismatchReason = (sourceVoltage, target) => {
  if (sourceVoltage === void 0) return void 0;
  const min = target.voltageMin;
  const max = target.voltageMax;
  if (min !== void 0 && sourceVoltage < min) return "low";
  if (max !== void 0 && sourceVoltage > max) return "high";
  return void 0;
};
var digitalSignalSourcesForInput = (context, input) => context.signalReachableHandles(input).filter((candidate) => candidate.node.id !== input.node.id).filter(isDigitalSource);
var digitalSourcesForSignalInput = (context, input, allowedFunctions = ["dig_out", "dig_clock_out"]) => context.signalReachableHandles(input).filter((candidate) => candidate.node.id !== input.node.id).filter((candidate) => allowedFunctions.some((fn) => hasFunction4(candidate, fn)));
var signalPathContainsHandle = (context, input, target) => input.key === target.key || context.signalReachableHandles(input).some((candidate) => candidate.key === target.key);
var pathHasSupply = (context, input) => {
  const net = context.getNetByHandle(input);
  return Boolean(net?.classifications.includes("suppl_net_type")) || context.signalReachableHandles(input).some((candidate) => hasFunction4(candidate, "suppl_out"));
};
var pathHasGroundOrBias = (context, input) => {
  const net = context.getNetByHandle(input);
  return Boolean(net?.classifications.includes("gnd_net_type")) || context.signalReachableHandles(input).some((candidate) => hasFunction4(candidate, "gnd")) || hasValidDigitalBias(context, input);
};
var isLedDataOrBackupSink = (handle) => handle.node.data.group === "led" && (hasFunction4(handle, "dig_in") || hasFunction4(handle, "dig_backup_in"));
var pathLedDataOrBackupSinks = (context, input) => context.signalReachableHandles(input).filter((candidate) => candidate.key !== input.key).filter(isLedDataOrBackupSink);
var sn74Ahct125nPinGroups2 = [
  { input: "1A", output: "1Y" },
  { input: "2A", output: "2Y" },
  { input: "3A", output: "3Y" },
  { input: "4A", output: "4Y" }
];
var sn74Ahct125nChannelInputForOutput = (context, output) => {
  if (output.node.data.technicalID !== "SN74AHCT125N") return void 0;
  const channel = sn74Ahct125nPinGroups2.find((group) => group.output === output.handle.hid);
  if (!channel) return void 0;
  return context.getHandle(output.node.id, channel.input);
};
var resolveLogicalDigitalOrigin = (context, sourceHandle, visited = /* @__PURE__ */ new Set()) => {
  if (visited.has(sourceHandle.key)) return void 0;
  visited.add(sourceHandle.key);
  if (sourceHandle.node.data.group === "controller") return sourceHandle;
  const channelInput = sn74Ahct125nChannelInputForOutput(context, sourceHandle);
  if (!channelInput) return void 0;
  const upstreamSources = digitalSourcesForSignalInput(context, channelInput, ["dig_out"]).filter((candidate) => candidate.key !== sourceHandle.key);
  if (upstreamSources.length !== 1) return void 0;
  return resolveLogicalDigitalOrigin(context, upstreamSources[0], visited);
};
var shouldCheckDigitalSignalVoltage = (net, digitalSources) => net.classifications.includes("digital_net_type") || net.classifications.length === 0 && digitalSources.length > 0;
var mainsFunctions = ["line_in", "line_out", "neutral_in", "neutral_out", "pe_in", "pe_out"];
var hasMainsFunction = (handle) => mainsFunctions.some((fn) => hasFunction4(handle, fn));
var hasAnyConnectedEdge = (handles) => handles.some((handle) => handle.connectedEdges.length > 0);
var issueTargetsForInvalidWire = (invalidWire) => [
  edgeTarget3(invalidWire.edge),
  ...invalidWire.node ? [nodeTarget3(invalidWire.node)] : []
];
var checkWireConnectedToHiddenOrMissingHandle = (context) => context.invalidWires.map((invalidWire) => translatedIssue3(
  "network-rules",
  "wireConnectedToHiddenOrMissingHandle",
  `wire-connected-to-hidden-or-missing-handle-${invalidWire.edge.id}-${invalidWire.side}`,
  "error",
  {
    wire: invalidWire.edge.id,
    side: invalidWire.side,
    handle: invalidWire.handleId || "unknown",
    reason: checkText3(`invalidWireReasons.${invalidWire.reason}`)
  },
  issueTargetsForInvalidWire(invalidWire),
  edgeIssueOptions(invalidWire.edge, "wire-connected-to-hidden-or-missing-handle", 90, 10)
));
var checkDuplicateParallelWires = (context) => {
  const groups = /* @__PURE__ */ new Map();
  context.edges.forEach((edge) => {
    const a = `${edge.source}:${edge.sourceHandle || ""}`;
    const b = `${edge.target}:${edge.targetHandle || ""}`;
    const key = [a, b].sort().join("<->");
    groups.set(key, [...groups.get(key) || [], edge]);
  });
  return Array.from(groups.values()).filter((edges) => edges.length > 1).map((edges) => translatedIssue3(
    "network-rules",
    "duplicateParallelWire",
    `duplicate-parallel-wire-${edges.map((edge) => edge.id).sort().join("-")}`,
    "info",
    { count: edges.length },
    edges.map((edge) => edgeTarget3(edge)),
    edgeIssueOptions(edges[0], "duplicate-parallel-wire", 35, 170)
  ));
};
var checkWireWithoutPhysicalParameters = (context) => context.componentLinkedNets.filter((net) => netHasAnyClassification(net, ["suppl_net_type", "gnd_net_type", "usb_net_type"])).flatMap((net) => net.edges.map((edge) => ({ net, edge }))).filter(({ edge }) => (edge.data?.physType === "single" || edge.data?.physType === "usb") && (typeof edge.data?.physLength !== "number" || edge.data.physLength <= 0 || typeof edge.data?.physCrosssection !== "number" || edge.data.physCrosssection <= 0)).map(({ edge }) => translatedIssue3(
  "network-rules",
  "wireWithoutPhysicalParameters",
  `wire-without-physical-parameters-${edge.id}`,
  "warning",
  void 0,
  [edgeTarget3(edge)],
  edgeIssueOptions(edge, "wire-without-physical-parameters", 40, 150, {
    suppressedBy: ["wire-connected-to-hidden-or-missing-handle"]
  })
));
var formatMm22 = (value) => Number.isInteger(value) ? String(value) : String(Number(value.toFixed(3)));
var handleNodeTarget2 = (handle) => ({
  ...nodeTarget3(handle.node),
  handleId: handle.handle.hid
});
var edgeCrossSectionMm2 = (edge) => {
  const result = normalizeWireCrosssectionToMm2(
    edge.data?.physCrosssection,
    edge.data?.physCrosssectionUnit
  );
  return result.ok ? result.crosssectionMm2 : void 0;
};
var checkPinCrossSectionLimit = (context) => context.handles.flatMap((handle) => {
  if (handle.connectedEdges.length === 0) return [];
  const connectedEdgesWithCrossSection = handle.connectedEdges.map((edge) => ({ edge, crossSectionMm2: edgeCrossSectionMm2(edge) })).filter((item) => item.crossSectionMm2 !== void 0);
  if (connectedEdgesWithCrossSection.length === 0) return [];
  const totalCrossSectionMm2 = connectedEdgesWithCrossSection.reduce((sum, item) => sum + item.crossSectionMm2, 0);
  const absoluteLimit = handle.handle.maxCrossSectionAbsolute;
  const warningLimit = handle.handle.maxCrossSectionWarning;
  const isMultiple = connectedEdgesWithCrossSection.length > 1;
  const absoluteIssueKey = isMultiple ? "pinTotalCrossSectionTooLarge" : "pinWireCrossSectionTooLarge";
  const warningIssueKey = isMultiple ? "pinTotalCrossSectionDifficult" : "pinWireCrossSectionDifficult";
  const targets = [
    handleNodeTarget2(handle),
    ...connectedEdgesWithCrossSection.map((item) => edgeTarget3(item.edge, [handle.node]))
  ];
  const values = {
    handle: describeHandle(handle),
    total: formatMm22(totalCrossSectionMm2),
    limit: formatMm22(absoluteLimit ?? warningLimit ?? 0)
  };
  if (absoluteLimit !== void 0 && totalCrossSectionMm2 > absoluteLimit) {
    return [translatedIssue3(
      "network-rules",
      absoluteIssueKey,
      `pin-cross-section-too-large-${handle.key}`,
      "error",
      { ...values, limit: formatMm22(absoluteLimit) },
      targets,
      handleIssueOptions(handle, "pin-cross-section-too-large", 80, 30, {
        suppressedBy: ["wire-connected-to-hidden-or-missing-handle"]
      })
    )];
  }
  if (warningLimit !== void 0 && totalCrossSectionMm2 > warningLimit) {
    return [translatedIssue3(
      "network-rules",
      warningIssueKey,
      `pin-cross-section-warning-${handle.key}`,
      "warning",
      { ...values, limit: formatMm22(warningLimit) },
      targets,
      handleIssueOptions(handle, "pin-cross-section-warning", 55, 105, {
        suppressedBy: ["wire-connected-to-hidden-or-missing-handle"]
      })
    )];
  }
  return [];
});
var checkMainsWireConnectedToLowVoltageComponent = (context) => context.componentLinkedNets.filter((net) => netHasAnyClassification(net, ["L_net_type", "N_net_type", "PE_net_type"])).flatMap((net) => net.handles.filter((handle) => !hasMainsFunction(handle)).filter((handle) => isTechnicalComponent(handle.node)).filter((handle) => !isPassiveConnectorComponent(handle.node)).map((handle) => ({ net, handle }))).map(({ net, handle }) => translatedIssue3(
  "network-rules",
  "mainsWireConnectedToLowVoltageComponent",
  `mains-wire-connected-to-low-voltage-component-${handle.key}`,
  "error",
  { component: componentName3(handle.node), handle: describeComponentHandle2(handle) },
  [
    ...handleTargets2(handle),
    ...netTargets2(net)
  ],
  handleIssueOptions(handle, "mains-wire-connected-to-low-voltage-component", 95, 4, {
    suppresses: ["mixed-classification"]
  })
));
var checkGroundAndSupplyPolaritySwapped = (net) => translatedIssue3(
  "network-rules",
  "groundAndSupplyPolaritySwapped",
  `network-ground-and-supply-polarity-swapped-${net.id}`,
  "error",
  void 0,
  netTargets2(net),
  netIssueOptions(net, "polarity-ground-supply", 95, 8, {
    suppresses: ["mixed-classification", "supply-input-without-source", "supply-source-without-consumer"]
  })
);
var checkSupplyVoltageUnknown = (context, net) => {
  const sources = independentSupplySources(context, net);
  if (sources.length !== 1) return void 0;
  if (context.resolveVoltageOut(sources[0].handles[0]) !== void 0) return void 0;
  const supplyInputs = handlesWithAnyFunction(net.handles, ["suppl_in"]).filter((handle) => !isUsbFull(handle));
  if (supplyInputs.length === 0) return void 0;
  return translatedIssue3(
    "network-rules",
    "supplyVoltageUnknown",
    `network-supply-voltage-unknown-${net.id}`,
    "warning",
    { source: sources[0].handles.map(describeHandle).join(", ") },
    [
      ...netTargets2(net),
      ...supplyInputs.flatMap(handleTargets2),
      ...sources[0].handles.flatMap(handleTargets2)
    ],
    netIssueOptions(net, "supply-voltage-unknown", 55, 95, {
      suppressedBy: ["supply-voltage-mismatch", "multiple-supply-sources"]
    })
  );
};
var checkFuseBypassed = (context) => context.nodes.flatMap((node) => (node.data.internalConnections || []).filter((connection) => connection.kind === "fuse").flatMap((connection) => {
  const fromHandle = context.getHandle(node.id, connection.fromHandle);
  const toHandle = context.getHandle(node.id, connection.toHandle);
  if (!fromHandle || !toHandle) return [];
  const fromNet = context.getComponentLinkedElementaryBasedNetByHandle(fromHandle);
  const toNet = context.getComponentLinkedElementaryBasedNetByHandle(toHandle);
  if (!fromNet || !toNet || fromNet.id !== toNet.id) return [];
  return [translatedIssue3(
    "network-rules",
    "fuseBypassed",
    `fuse-bypassed-${node.id}-${connection.fromHandle}-${connection.toHandle}`,
    "error",
    { component: componentName3(node) },
    [
      nodeTarget3(node),
      ...netTargets2(fromNet)
    ],
    netIssueOptions(fromNet, "fuse-bypassed", 90, 18, {
      suppresses: ["duplicate-parallel-wire"]
    })
  )];
}));
var digitalDataIn = (handles) => handles.find((handle) => hasFunction4(handle, "dig_in"));
var digitalBackupIn = (handles) => handles.find((handle) => hasFunction4(handle, "dig_backup_in"));
var digitalClockIn = (handles) => handles.find((handle) => hasFunction4(handle, "dig_clock_in"));
var ledInputGroupKey = (handleId) => {
  const repeatedMiddleMatch = handleId.match(/_middle_\d+$/);
  if (repeatedMiddleMatch) return repeatedMiddleMatch[0].slice(1);
  const fixedPositionMatch = handleId.match(/_(start|end)$/);
  return fixedPositionMatch ? fixedPositionMatch[1] : void 0;
};
var ledUpstreamDataSource = (context, dataIn) => {
  const sources = digitalSignalSourcesForInput(context, dataIn).filter((source) => source.node.id !== dataIn.node.id).filter((source) => source.node.data.group === "led").filter((source) => hasFunction4(source, "dig_out"));
  return sources.length === 1 ? sources[0] : void 0;
};
var isFirstLedBackupInputTiedToGround = (context, handle) => {
  if (handle.node.data.group !== "led" || !hasFunction4(handle, "dig_backup_in")) return false;
  const backupNet = context.getNetByHandle(handle);
  if (!backupNet?.classifications.includes("gnd_net_type")) return false;
  const nodeHandles = context.handles.filter((candidate) => candidate.node.id === handle.node.id);
  const dataIn = digitalDataIn(nodeHandles);
  return Boolean(dataIn && !ledUpstreamDataSource(context, dataIn));
};
var hasResolvedDigitalSink = (context, handle) => hasReachableDigitalSource(context, handle) || hasValidDigitalBias(context, handle) || isFirstLedBackupInputTiedToGround(context, handle);
var clockedLedClockMissingIssue = (reason, node, dataIn, clockIn, targets = []) => translatedIssue3(
  "network-rules",
  "clockedLedClockMissing",
  `clocked-led-clock-missing-${clockIn.key}`,
  "error",
  {
    component: componentName3(node),
    reason: checkText3(`rules.network-rules.issues.clockedLedClockMissing.reasons.${reason}`)
  },
  [
    ...handleTargets2(dataIn),
    ...handleTargets2(clockIn),
    ...targets
  ],
  handleIssueOptions(clockIn, "clocked-led-clock-missing", 85, 46, {
    suppresses: ["digital-sink-without-source"]
  })
);
var checkDigitalBackupPairMismatch = (context) => {
  const issues = [];
  handlesByNode2(context).forEach((nodeHandles) => {
    const node = nodeHandles[0]?.node;
    if (!node || node.data.group !== "led") return;
    const dataIn = digitalDataIn(nodeHandles);
    const backupIn = digitalBackupIn(nodeHandles);
    if (!dataIn || !backupIn) return;
    const backupNet = context.getNetByHandle(backupIn);
    const upstreamData = ledUpstreamDataSource(context, dataIn);
    if (upstreamData) {
      const upstreamBackupOut = context.handles.find((handle) => handle.node.id === upstreamData.node.id && hasFunction4(handle, "dig_backup_out"));
      const hasMatchingBackup = Boolean(upstreamBackupOut && backupNet?.handles.some((handle) => handle.key === upstreamBackupOut.key));
      if (hasMatchingBackup) return;
      issues.push(translatedIssue3(
        "network-rules",
        "digitalBackupPairMismatch",
        `digital-backup-pair-mismatch-${backupIn.key}`,
        "error",
        {
          component: componentName3(node),
          source: componentName3(upstreamData.node)
        },
        [
          ...handleTargets2(dataIn),
          ...handleTargets2(backupIn),
          ...handleTargets2(upstreamData),
          ...upstreamBackupOut ? handleTargets2(upstreamBackupOut) : []
        ],
        handleIssueOptions(backupIn, "digital-backup-pair-mismatch", 75, 70, {
          suppresses: ["digital-sink-without-source"]
        })
      ));
      return;
    }
    if (backupNet?.classifications.includes("gnd_net_type")) return;
    const dataNet = context.getNetByHandle(dataIn);
    const backupInDataNet = Boolean(dataNet && backupNet && dataNet.id === backupNet.id);
    issues.push(translatedIssue3(
      "network-rules",
      backupInDataNet ? "digitalBackupInputTiedToData" : "digitalBackupInputNotGrounded",
      backupInDataNet ? `digital-backup-input-tied-to-data-${backupIn.key}` : `digital-backup-input-not-grounded-${backupIn.key}`,
      backupInDataNet ? "warning" : "error",
      { component: componentName3(node) },
      [
        ...handleTargets2(dataIn),
        ...handleTargets2(backupIn)
      ],
      handleIssueOptions(
        backupIn,
        backupInDataNet ? "digital-backup-input-tied-to-data" : "digital-backup-input-not-grounded",
        75,
        70
      )
    ));
  });
  return issues;
};
var checkClockedLedClockMissing = (context) => {
  const issues = [];
  handlesByNode2(context).forEach((nodeHandles) => {
    const node = nodeHandles[0]?.node;
    if (!node || node.data.group !== "led") return;
    const dataIn = digitalDataIn(nodeHandles);
    const clockIn = digitalClockIn(nodeHandles);
    if (!dataIn || !clockIn || dataIn.connectedEdges.length === 0) return;
    if (clockIn.connectedEdges.length === 0) {
      issues.push(clockedLedClockMissingIssue("unconnected", node, dataIn, clockIn));
      return;
    }
    const upstreamData = ledUpstreamDataSource(context, dataIn);
    if (upstreamData) {
      const upstreamClockOut = context.handles.find((handle) => handle.node.id === upstreamData.node.id && hasFunction4(handle, "dig_clock_out"));
      const hasMatchingClock = Boolean(upstreamClockOut && signalPathContainsHandle(context, clockIn, upstreamClockOut));
      if (hasMatchingClock) return;
      issues.push(clockedLedClockMissingIssue(
        "ledChainMismatch",
        node,
        dataIn,
        clockIn,
        [
          ...handleTargets2(upstreamData),
          ...upstreamClockOut ? handleTargets2(upstreamClockOut) : []
        ]
      ));
      return;
    }
    if (signalPathContainsHandle(context, dataIn, clockIn)) {
      issues.push(clockedLedClockMissingIssue("sameAsData", node, dataIn, clockIn));
      return;
    }
    if (pathHasSupply(context, clockIn)) {
      issues.push(clockedLedClockMissingIssue("supply", node, dataIn, clockIn));
      return;
    }
    if (pathHasGroundOrBias(context, clockIn)) {
      issues.push(clockedLedClockMissingIssue("groundOrBias", node, dataIn, clockIn));
      return;
    }
    const clockSources = digitalSourcesForSignalInput(context, clockIn);
    if (clockSources.length === 0) {
      issues.push(clockedLedClockMissingIssue("noDigitalSource", node, dataIn, clockIn));
      return;
    }
    const ledDataOrBackupSinks = pathLedDataOrBackupSinks(context, clockIn);
    if (ledDataOrBackupSinks.length > 0) {
      issues.push(clockedLedClockMissingIssue(
        "ledDataOrBackupNet",
        node,
        dataIn,
        clockIn,
        ledDataOrBackupSinks.flatMap(handleTargets2)
      ));
      return;
    }
    const dataSources = digitalSourcesForSignalInput(context, dataIn, ["dig_out"]);
    const dataOrigins = dataSources.map((source) => resolveLogicalDigitalOrigin(context, source)).filter((origin) => Boolean(origin));
    const clockOrigins = clockSources.map((source) => resolveLogicalDigitalOrigin(context, source)).filter((origin) => Boolean(origin));
    const uniqueDataOriginIds = [...new Set(dataOrigins.map((origin) => origin.node.id))];
    const uniqueClockOriginIds = [...new Set(clockOrigins.map((origin) => origin.node.id))];
    if (uniqueDataOriginIds.length === 1) {
      if (uniqueClockOriginIds.length === 0) {
        issues.push(clockedLedClockMissingIssue("noControllerOrigin", node, dataIn, clockIn));
        return;
      }
      if (uniqueClockOriginIds.length === 1 && uniqueClockOriginIds[0] !== uniqueDataOriginIds[0]) {
        issues.push(clockedLedClockMissingIssue("differentController", node, dataIn, clockIn));
      }
    }
  });
  return issues;
};
var checkDigitalLedSignalGroupGroundMissing = (context) => {
  const issues = [];
  handlesByNode2(context).forEach((nodeHandles) => {
    const node = nodeHandles[0]?.node;
    if (!node || node.data.group !== "led") return;
    const digitalSignalInputs = nodeHandles.filter((handle) => (hasFunction4(handle, "dig_in") || hasFunction4(handle, "dig_clock_in")) && handle.connectedEdges.length > 0);
    if (digitalSignalInputs.length === 0) return;
    const gndHandlesByGroup = /* @__PURE__ */ new Map();
    handlesWithAnyFunction(nodeHandles, ["gnd"]).forEach((handle) => {
      const groupKey = ledInputGroupKey(handle.handle.hid);
      if (!groupKey) return;
      gndHandlesByGroup.set(groupKey, [...gndHandlesByGroup.get(groupKey) || [], handle]);
    });
    const signalInputsByGroup = /* @__PURE__ */ new Map();
    digitalSignalInputs.forEach((handle) => {
      const groupKey = ledInputGroupKey(handle.handle.hid);
      if (!groupKey) return;
      signalInputsByGroup.set(groupKey, [...signalInputsByGroup.get(groupKey) || [], handle]);
    });
    signalInputsByGroup.forEach((signalInputs, groupKey) => {
      const gndHandles = gndHandlesByGroup.get(groupKey) || [];
      const hasConnectedGroupGround = gndHandles.some((handle) => handle.connectedEdges.length > 0);
      if (hasConnectedGroupGround) return;
      issues.push(translatedIssue3(
        "component-rules",
        "digitalLedSignalGroupGroundMissing",
        `digital-led-signal-group-ground-missing-${node.id}-${groupKey}`,
        "error",
        {
          component: componentName3(node),
          group: groupKey,
          signals: signalInputs.map(describeComponentHandle2).join(", ")
        },
        [
          nodeTarget3(node),
          ...signalInputs.flatMap(handleTargets2),
          ...gndHandles.flatMap(handleTargets2)
        ],
        {
          priority: 47,
          specificity: 85,
          fingerprint: {
            scope: "component",
            key: `${node.id}:${groupKey}`,
            problem: "digital-led-signal-group-ground-missing"
          },
          suppressedBy: ["ground-missing"]
        }
      ));
    });
  });
  return issues;
};
var checkSignalOutputWithoutConsumer = (context) => context.componentLinkedNets.flatMap((net) => signalRuleDefinitions.flatMap((definition) => {
  if (!net.classifications.includes(definition.classification)) return [];
  const sources = effectiveSignalSourcesForNet(context, net, definition);
  const sinks = effectiveSignalSinksForNet(context, net, definition);
  return sources.filter((source) => source.connectedEdges.length > 0).filter((source) => !sinks.some((candidate) => candidate.key !== source.key)).map((source) => translatedIssue3(
    "network-rules",
    "signalOutputWithoutConsumer",
    `signal-output-without-consumer-${source.key}`,
    "warning",
    { signal: signalLabel(definition.id), source: describeHandle(source) },
    [
      ...handleTargets2(source),
      ...netTargets2(net)
    ],
    handleIssueOptions(source, `${definition.id}-output-without-consumer`, 50, 125, {
      suppressedBy: ["data-direction-wrong", "mixed-digital-signal-types"]
    })
  ));
}));
var checkDataDirectionWrong = (context) => context.componentLinkedNets.filter((net) => net.classifications.includes("digital_net_type")).flatMap((net) => {
  const dataSources = net.handles.filter((handle) => hasFunction4(handle, "dig_out") && !hasFunction4(handle, "dig_in"));
  const dataSinks = net.handles.filter((handle) => hasFunction4(handle, "dig_in") && !hasFunction4(handle, "dig_out"));
  if (dataSources.length > 1 && dataSinks.length === 0) {
    return [translatedIssue3(
      "network-rules",
      "dataDirectionWrong",
      `data-direction-wrong-output-only-${net.id}`,
      "error",
      { handles: dataSources.map(describeHandle).join(", ") },
      [
        ...netTargets2(net),
        ...dataSources.flatMap(handleTargets2)
      ],
      netIssueOptions(net, "data-direction-wrong", 80, 48, {
        suppresses: ["multiple-digital-sources", "digital-output-without-consumer"]
      })
    )];
  }
  if (dataSources.length === 0 && dataSinks.length > 1) {
    return [translatedIssue3(
      "network-rules",
      "dataDirectionWrong",
      `data-direction-wrong-input-only-${net.id}`,
      "error",
      { handles: dataSinks.map(describeHandle).join(", ") },
      [
        ...netTargets2(net),
        ...dataSinks.flatMap(handleTargets2)
      ],
      netIssueOptions(net, "data-direction-wrong", 80, 48, {
        suppresses: ["digital-sink-without-source"]
      })
    )];
  }
  return [];
});
var shortConnectedHandles = (nodeHandles, startHandleId) => {
  const handles = new Map(nodeHandles.map((handle) => [handle.handle.hid, handle]));
  const node = nodeHandles[0]?.node;
  const visited = /* @__PURE__ */ new Set();
  const queue = [startHandleId];
  while (queue.length > 0) {
    const current = queue.shift();
    if (!current || visited.has(current)) continue;
    visited.add(current);
    (node?.data.internalConnections || []).filter((connection) => connection.kind === "short").flatMap((connection) => {
      if (connection.fromHandle === current) return [connection.toHandle];
      if (connection.toHandle === current) return [connection.fromHandle];
      return [];
    }).filter((handleId) => !visited.has(handleId)).forEach((handleId) => queue.push(handleId));
  }
  return Array.from(visited.values()).map((handleId) => handles.get(handleId)).filter((handle) => Boolean(handle));
};
var checkControlledOutputWithoutControlInput = (context) => Array.from(handlesByNode2(context).values()).flatMap((nodeHandles) => {
  const node = nodeHandles[0]?.node;
  if (!node) return [];
  return nodeHandles.filter((output) => Boolean(output.handle.controllableBy) && output.connectedEdges.length > 0 && Boolean(context.getNetByHandle(output))).flatMap((output) => {
    const controlHandleId = output.handle.controllableBy;
    if (!controlHandleId) return [];
    const controlHandles = shortConnectedHandles(nodeHandles, controlHandleId);
    const hasDigitalControl = controlHandles.some((control) => handleHasDigitalSourceCapableNet(context, control));
    if (hasDigitalControl) return [];
    const controlLabel = controlHandles.length > 0 ? controlHandles.map(describeComponentHandle2).join(", ") : controlHandleId;
    const controlNetTargets = controlHandles.map((control) => context.getNetByHandle(control)).filter((net) => Boolean(net)).flatMap(netTargets2);
    return [translatedIssue3(
      "component-rules",
      "controlledOutputWithoutControlInput",
      `controlled-output-without-control-input-${output.key}`,
      "error",
      {
        component: componentName3(node),
        output: describeComponentHandle2(output),
        control: controlLabel
      },
      [
        nodeTarget3(node),
        ...handleTargets2(output),
        ...controlHandles.flatMap(handleTargets2),
        ...controlNetTargets
      ],
      handleIssueOptions(output, "controlled-output-without-control-input", 85, 52)
    )];
  });
});
var isAnalogLedStrip = (node) => node.data.group === "led" && node.data.technicalID.startsWith("AN_");
var checkAnalogLedColorChannelUnconnected = (context) => Array.from(handlesByNode2(context).values()).flatMap((nodeHandles) => {
  const node = nodeHandles[0]?.node;
  if (!node || !isAnalogLedStrip(node) || !hasAnyConnectedEdge(nodeHandles)) return [];
  return analogLedColorChannels.flatMap((channel) => {
    const channelHandles = handlesWithAnyFunction(nodeHandles, [channel.fn]);
    if (channelHandles.length === 0) return [];
    if (channelHandles.some((handle) => handle.connectedEdges.length > 0)) return [];
    return [translatedIssue3(
      "component-rules",
      "analogLedColorChannelUnconnected",
      `analog-led-color-channel-unconnected-${node.id}-${channel.id}`,
      "warning",
      {
        component: componentName3(node),
        color: analogLedColorLabel(channel.id),
        handles: channelHandles.map(describeComponentHandle2).join(", ")
      },
      [
        nodeTarget3(node),
        ...channelHandles.flatMap(handleTargets2)
      ],
      {
        priority: 85,
        specificity: 70,
        fingerprint: {
          scope: "component",
          key: `${node.id}:${channel.id}`,
          problem: "analog-led-color-channel-unconnected"
        }
      }
    )];
  });
});
var pwmSourceHandlesForChannelHandle = (context, handle) => context.getNetByHandle(handle)?.sourceHandles.filter((source) => hasFunction4(source, "pwm_out")) || [];
var checkAnalogLedColorChannelMultiplePwmSignals = (context) => Array.from(handlesByNode2(context).values()).flatMap((nodeHandles) => {
  const node = nodeHandles[0]?.node;
  if (!node || !isAnalogLedStrip(node)) return [];
  return analogLedColorChannels.flatMap((channel) => {
    const channelHandles = handlesWithAnyFunction(nodeHandles, [channel.fn]);
    const connectedChannelHandles = channelHandles.filter((handle) => handle.connectedEdges.length > 0);
    if (connectedChannelHandles.length === 0) return [];
    const pwmSourcesByKey = /* @__PURE__ */ new Map();
    const affectedNetsById = /* @__PURE__ */ new Map();
    connectedChannelHandles.forEach((handle) => {
      const net = context.getNetByHandle(handle);
      if (net) affectedNetsById.set(net.id, net);
      pwmSourceHandlesForChannelHandle(context, handle).forEach((source) => {
        pwmSourcesByKey.set(source.key, source);
      });
    });
    const pwmSources = Array.from(pwmSourcesByKey.values());
    if (pwmSources.length <= 1) return [];
    return [translatedIssue3(
      "component-rules",
      "analogLedColorChannelMultiplePwmSignals",
      `analog-led-color-channel-multiple-pwm-signals-${node.id}-${channel.id}`,
      "error",
      {
        component: componentName3(node),
        color: analogLedColorLabel(channel.id),
        signals: pwmSources.map(describeHandle).join(", "),
        handles: connectedChannelHandles.map(describeComponentHandle2).join(", ")
      },
      [
        nodeTarget3(node),
        ...connectedChannelHandles.flatMap(handleTargets2),
        ...pwmSources.flatMap(handleTargets2),
        ...Array.from(affectedNetsById.values()).flatMap(netTargets2)
      ],
      {
        priority: 44,
        specificity: 90,
        fingerprint: {
          scope: "component",
          key: `${node.id}:${channel.id}`,
          problem: "analog-led-color-channel-multiple-pwm-signals"
        },
        suppresses: ["multiple-pwm-sources"]
      }
    )];
  });
});
var fuseNominalValueIsMissing = (node, fieldId) => {
  if (!fieldId) return true;
  const inputValue = node.data.inputFields?.find((field) => field.technicalID === fieldId)?.value;
  if (typeof inputValue === "number" && inputValue > 0) return false;
  const selectValue = node.data.selectFields?.find((field) => field.technicalID === fieldId)?.selectedValue;
  return !(typeof selectValue === "number" && selectValue > 0);
};
var checkFuseCurrentMissingOrUnderspecified = (context) => context.nodes.flatMap((node) => {
  const fuseConnections = (node.data.internalConnections || []).filter((connection) => connection.kind === "fuse");
  if (fuseConnections.length === 0) return [];
  const missingConnections = fuseConnections.filter((connection) => typeof connection.nominalCurrent !== "number" && fuseNominalValueIsMissing(node, connection.nominalCurrentField || connection.fuseId));
  if (missingConnections.length === 0) return [];
  return [translatedIssue3(
    "component-rules",
    "fuseCurrentMissingOrUnderspecified",
    `fuse-current-missing-or-underspecified-${node.id}`,
    "info",
    { component: componentName3(node) },
    [nodeTarget3(node)],
    componentIssueOptions(node, "fuse-current-missing-or-underspecified", 45, 160)
  )];
});
var checkComponentHasOnlyOneTerminalConnected = (context) => Array.from(handlesByNode2(context).values()).flatMap((nodeHandles) => {
  const node = nodeHandles[0]?.node;
  if (!node || !isTechnicalComponent(node) || isPassiveConnectorComponent(node)) return [];
  if (!["Resistor", "Kerko", "Elko", "miniOTOFuse"].includes(node.data.technicalID)) return [];
  if (nodeHandles.length !== 2) return [];
  const connectedHandles = nodeHandles.filter((handle) => handle.connectedEdges.length > 0);
  if (connectedHandles.length !== 1) return [];
  return [translatedIssue3(
    "component-rules",
    "componentHasOnlyOneTerminalConnected",
    `component-has-only-one-terminal-connected-${node.id}`,
    "warning",
    { component: componentName3(node), handle: describeComponentHandle2(connectedHandles[0]) },
    [
      nodeTarget3(node),
      ...nodeHandles.flatMap(handleTargets2)
    ],
    componentIssueOptions(node, "component-has-only-one-terminal-connected", 65, 110, {
      suppressedBy: ["required-pin-unconnected"]
    })
  )];
});
var checkCapacitorPolarityMismatch = (context) => Array.from(handlesByNode2(context).values()).flatMap((nodeHandles) => {
  const node = nodeHandles[0]?.node;
  if (!node || node.data.technicalID !== "Elko") return [];
  const plus = nodeHandles.find((handle) => handle.handle.hid.toLowerCase().includes("plus"));
  const minus = nodeHandles.find((handle) => handle.handle.hid.toLowerCase().includes("minus"));
  if (!plus || !minus) return [];
  const plusNet = context.getNetByHandle(plus);
  const minusNet = context.getNetByHandle(minus);
  const plusWrong = plusNet?.classifications.includes("gnd_net_type") || false;
  const minusWrong = minusNet?.classifications.includes("suppl_net_type") || false;
  if (!plusWrong && !minusWrong) return [];
  return [translatedIssue3(
    "component-rules",
    "capacitorPolarityMismatch",
    `capacitor-polarity-mismatch-${node.id}`,
    "error",
    { component: componentName3(node) },
    [
      nodeTarget3(node),
      ...handleTargets2(plus),
      ...handleTargets2(minus)
    ],
    componentIssueOptions(node, "capacitor-polarity-mismatch", 90, 34, {
      suppresses: ["mixed-classification"]
    })
  )];
});
var checkMainsConnectorIncomplete = (context) => Array.from(handlesByNode2(context).values()).flatMap((nodeHandles) => {
  const node = nodeHandles[0]?.node;
  if (!node) return [];
  const lineHandles = handlesWithAnyFunction(nodeHandles, ["line_in"]);
  const neutralHandles = handlesWithAnyFunction(nodeHandles, ["neutral_in"]);
  if (lineHandles.length === 0 || neutralHandles.length === 0) return [];
  const lineOk = lineHandles.some((handle) => handleNetHasClassification(context, handle, "L_net_type"));
  const neutralOk = neutralHandles.some((handle) => handleNetHasClassification(context, handle, "N_net_type"));
  if (lineOk === neutralOk) return [];
  return [translatedIssue3(
    "component-rules",
    "mainsConnectorIncomplete",
    `mains-connector-incomplete-${node.id}`,
    "error",
    { component: componentName3(node) },
    [
      nodeTarget3(node),
      ...lineHandles.flatMap(handleTargets2),
      ...neutralHandles.flatMap(handleTargets2)
    ],
    componentIssueOptions(node, "mains-connector-incomplete", 75, 14, {
      suppresses: ["mains-input-missing"]
    })
  )];
});
var checkProtectiveEarthMissingForMetalOrMainsDevice = (context) => Array.from(handlesByNode2(context).values()).flatMap((nodeHandles) => {
  const node = nodeHandles[0]?.node;
  if (!node) return [];
  const peHandles = handlesWithAnyFunction(nodeHandles, ["pe_in"]);
  if (peHandles.length === 0) return [];
  const mainsUsed = handlesWithAnyFunction(nodeHandles, ["line_in", "neutral_in"]).some((handle) => handle.connectedEdges.length > 0 || handleNetHasClassification(context, handle, "L_net_type") || handleNetHasClassification(context, handle, "N_net_type"));
  if (!mainsUsed) return [];
  const peOk = peHandles.some((handle) => handleNetHasClassification(context, handle, "PE_net_type"));
  if (peOk) return [];
  return [translatedIssue3(
    "component-rules",
    "protectiveEarthMissingForMetalOrMainsDevice",
    `protective-earth-missing-${node.id}`,
    "error",
    { component: componentName3(node) },
    [
      nodeTarget3(node),
      ...peHandles.flatMap(handleTargets2)
    ],
    componentIssueOptions(node, "protective-earth-missing", 80, 16, {
      suppresses: ["mains-input-missing"]
    })
  )];
});
var checkIsolatedComponent = (context) => Array.from(handlesByNode2(context).values()).flatMap((nodeHandles) => {
  const node = nodeHandles[0]?.node;
  if (!node || !isTechnicalComponent(node)) return [];
  if (hasAnyConnectedEdge(nodeHandles)) return [];
  return [translatedIssue3(
    "component-rules",
    "isolatedComponent",
    `isolated-component-${node.id}`,
    "info",
    { component: componentName3(node) },
    [nodeTarget3(node)],
    componentIssueOptions(node, "isolated-component", 30, 180)
  )];
});
var hasCheckRelevantFunction = (handle) => handle.functions.some((fn) => fn !== "unknown" && fn !== "not_connected");
var checkComponentDefinitionIncompleteForChecks = (context) => context.handles.filter((handle) => handle.rawFunctions.length === 0 || hasFunction4(handle, "suppl_in") && (handle.voltageMin === void 0 || handle.voltageMax === void 0) || (hasFunction4(handle, "suppl_out") || hasFunction4(handle, "dig_out") || hasFunction4(handle, "dig_clock_out") || hasFunction4(handle, "dig_backup_out")) && context.resolveVoltageOut(handle) === void 0).map((handle) => translatedIssue3(
  "component-rules",
  "componentDefinitionIncompleteForChecks",
  `component-definition-incomplete-for-checks-${handle.key}`,
  "info",
  { component: componentName3(handle.node), handle: describeComponentHandle2(handle) },
  handleTargets2(handle),
  handleIssueOptions(handle, "component-definition-incomplete-for-checks", 60, 900, {
    diagnosticOnly: true
  })
));
var allowedMultiFunctionSets = /* @__PURE__ */ new Set([
  ["dig_in", "dig_out"].sort().join("|"),
  ["dig_in", "dig_out", "an_in"].sort().join("|"),
  ["dig_clock_in", "dig_clock_out"].sort().join("|"),
  ["dig_backup_in", "dig_backup_out"].sort().join("|"),
  ["dig_in", "an_in"].sort().join("|")
]);
var checkAmbiguousMultiFunctionHandle = (context) => context.handles.filter((handle) => handle.functions.filter((fn) => fn !== "unknown").length > 1).filter(hasCheckRelevantFunction).filter((handle) => !allowedMultiFunctionSets.has(handle.functions.slice().sort().join("|"))).map((handle) => translatedIssue3(
  "component-rules",
  "ambiguousMultiFunctionHandle",
  `ambiguous-multi-function-handle-${handle.key}`,
  "info",
  {
    handle: describeHandle(handle),
    functions: handle.functions.join(", ")
  },
  handleTargets2(handle),
  handleIssueOptions(handle, "ambiguous-multi-function-handle", 60, 910, {
    diagnosticOnly: true
  })
));
var checkUnusedRequiredFunctionalGroup = (context) => Array.from(handlesByNode2(context).values()).flatMap((nodeHandles) => {
  const node = nodeHandles[0]?.node;
  if (!node || node.data.group !== "led") return [];
  const dataIn = digitalDataIn(nodeHandles);
  const hasLedInputUse = Boolean(dataIn && dataIn.connectedEdges.length > 0);
  if (!hasLedInputUse) return [];
  const supplyInputs = handlesWithAnyFunction(nodeHandles, ["suppl_in"]);
  const gndInputs = handlesWithAnyFunction(nodeHandles, ["gnd"]);
  const missingRequired = [
    ...!supplyInputs.some((handle) => handle.connectedEdges.length > 0 || handleNetHasClassification(context, handle, "suppl_net_type")) ? supplyInputs : [],
    ...!gndInputs.some((handle) => handle.connectedEdges.length > 0 || handleNetHasClassification(context, handle, "gnd_net_type")) ? gndInputs : []
  ];
  if (missingRequired.length === 0) return [];
  return [translatedIssue3(
    "component-rules",
    "unusedRequiredFunctionalGroup",
    `unused-required-functional-group-${node.id}`,
    "warning",
    { component: componentName3(node) },
    [
      nodeTarget3(node),
      ...dataIn ? handleTargets2(dataIn) : [],
      ...missingRequired.flatMap(handleTargets2)
    ],
    componentIssueOptions(node, "unused-required-functional-group", 80, 75, {
      suppresses: ["power-missing", "ground-missing"]
    })
  )];
});
var runNetworkRules = (context, settings) => {
  const issues = [
    ...checkWireConnectedToHiddenOrMissingHandle(context),
    ...checkDuplicateParallelWires(context),
    ...checkWireWithoutPhysicalParameters(context),
    ...checkWireProtectionRules(context, settings.wireAmpacity),
    ...checkPinCrossSectionLimit(context),
    ...checkMainsWireConnectedToLowVoltageComponent(context),
    ...checkFuseBypassed(context)
  ];
  const priorityBlockedNetIds = /* @__PURE__ */ new Set();
  const componentLinkedNets = context.componentLinkedNets;
  const gndHandles = context.handles.filter((handle) => hasFunction4(handle, "gnd"));
  const gndNets = componentLinkedNets.filter((net) => net.classifications.includes("gnd_net_type"));
  const gndHandlesWithoutUsbPower = gndHandles.filter((handle) => !nodeHasValidUsbPowerConnection(context, handle.node.id) && !nodeHasInvalidUsbPowerConnection(context, handle.node.id));
  if (gndHandlesWithoutUsbPower.length > 0 && gndNets.length === 0) {
    issues.push(translatedIssue3(
      "network-rules",
      "groundMissing",
      "network-ground-missing",
      "error",
      void 0,
      gndHandlesWithoutUsbPower.flatMap(handleTargets2),
      diagramIssueOptions("ground-missing", 50, 30)
    ));
  }
  if (gndNets.length >= 2) {
    gndNets.forEach((net) => priorityBlockedNetIds.add(net.id));
    issues.push(translatedIssue3(
      "network-rules",
      "groundMultiple",
      "network-ground-multiple",
      "error",
      { count: gndNets.length },
      gndNets.flatMap(netTargets2),
      diagramIssueOptions("ground-multiple", 70, 20)
    ));
  }
  componentLinkedNets.filter((net) => net.classifications.includes("gnd_net_type") && net.classifications.includes("suppl_net_type")).forEach((net) => {
    priorityBlockedNetIds.add(net.id);
    issues.push(checkGroundAndSupplyPolaritySwapped(net));
  });
  componentLinkedNets.filter((net) => netHasAnyClassification(net, ["L_net_type", "N_net_type"]) && netHasAnyClassification(net, lowVoltageOrSignalClassifications)).forEach((net) => {
    priorityBlockedNetIds.add(net.id);
    issues.push(translatedIssue3(
      "network-rules",
      "mainsLowVoltageMixed",
      `network-mains-low-voltage-mixed-${net.id}`,
      "error",
      { classifications: net.classifications.map(classificationLabel).join(", ") },
      netTargets2(net),
      netIssueOptions(net, "mains-low-voltage-mixed", 90, 5, {
        suppresses: ["mixed-classification"]
      })
    ));
  });
  componentLinkedNets.filter((net) => net.classifications.includes("PE_net_type") && netHasAnyClassification(net, activeOrSignalClassifications)).forEach((net) => {
    priorityBlockedNetIds.add(net.id);
    issues.push(translatedIssue3(
      "network-rules",
      "peActiveMixed",
      `network-pe-active-mixed-${net.id}`,
      "error",
      { classifications: net.classifications.map(classificationLabel).join(", ") },
      netTargets2(net),
      netIssueOptions(net, "pe-active-mixed", 90, 6, {
        suppresses: ["mixed-classification"]
      })
    ));
  });
  componentLinkedNets.filter((net) => net.classifications.includes("rs485_a_net_type") && net.classifications.includes("rs485_b_net_type")).forEach((net) => {
    priorityBlockedNetIds.add(net.id);
    issues.push(translatedIssue3(
      "network-rules",
      "rs485Mixed",
      `network-rs485-a-b-mixed-${net.id}`,
      "error",
      void 0,
      netTargets2(net),
      netIssueOptions(net, "rs485-mixed", 80, 25, {
        suppresses: ["mixed-classification"]
      })
    ));
  });
  componentLinkedNets.filter((net) => net.classifications.includes("usb_net_type")).forEach((net) => {
    const reasons = usbPowerPairInvalidReasons(net);
    if (reasons.length === 0) return;
    priorityBlockedNetIds.add(net.id);
    issues.push(translatedIssue3(
      "network-rules",
      "usbPowerPairInvalid",
      `network-usb-power-pair-invalid-${net.id}`,
      "error",
      {
        reason: reasons.join("; ")
      },
      netTargets2(net),
      netIssueOptions(net, "usb-power-pair-invalid", 80, 39, {
        suppresses: ["usb-sink-without-source", "multiple-usb-sources", "mixed-classification"]
      })
    ));
  });
  componentLinkedNets.filter((net) => net.classifications.length > 1).filter((net) => !priorityBlockedNetIds.has(net.id)).forEach((net) => {
    priorityBlockedNetIds.add(net.id);
    issues.push(translatedIssue3(
      "network-rules",
      "mixedClassifications",
      `network-mixed-classifications-${net.id}`,
      "error",
      { classifications: net.classifications.map(classificationLabel).join(", ") },
      netTargets2(net),
      netIssueOptions(net, "mixed-classification", 20, 80, {
        suppressedBy: ["mains-low-voltage-mixed", "pe-active-mixed", "rs485-mixed"]
      })
    ));
  });
  componentLinkedNets.filter((net) => net.classifications.includes("suppl_net_type")).filter((net) => !priorityBlockedNetIds.has(net.id)).forEach((net) => {
    const sources = independentSupplySources(context, net);
    if (sources.length <= 1) return;
    issues.push(translatedIssue3(
      "network-rules",
      "multipleSupplySources",
      `network-multiple-supply-sources-${net.id}`,
      "error",
      {
        count: sources.length,
        sources: sources.map((source) => source.handles.map(describeHandle).join(" / ")).join("; ")
      },
      [
        ...netTargets2(net),
        ...sources.flatMap((source) => source.handles.flatMap(handleTargets2))
      ],
      netIssueOptions(net, "multiple-supply-sources", 70, 35, {
        suppresses: ["supply-voltage-mismatch", "supply-source-without-consumer"]
      })
    ));
  });
  componentLinkedNets.filter((net) => !priorityBlockedNetIds.has(net.id)).forEach((net) => {
    signalRuleDefinitions.forEach((definition) => {
      if (definition.id === "usb" && !net.classifications.includes("usb_net_type")) return;
      const sinks = effectiveSignalSinksForNet(context, net, definition).filter((handle) => isFirstSinkDefinitionForHandle(handle, definition)).filter((handle) => !hasResolvedRoleForOtherSignal(context, net, handle, definition));
      const unresolvedSinks = definition.id === "digital" ? sinks.filter((handle) => !hasResolvedDigitalSink(context, handle)) : sinks;
      if (unresolvedSinks.length === 0 || net.classifications.includes(definition.classification)) return;
      issues.push(translatedIssue3(
        "network-rules",
        "signalSinkWithoutSource",
        `network-${definition.id}-sink-without-source-${net.id}`,
        "error",
        {
          signal: signalLabel(definition.id),
          sinks: unresolvedSinks.map(describeHandle).join(", ")
        },
        [
          ...netTargets2(net),
          ...unresolvedSinks.flatMap(handleTargets2)
        ],
        netIssueOptions(net, `${definition.id}-sink-without-source`, 60, 50, {
          suppressedBy: ["mixed-digital-signal-types", "data-direction-wrong"]
        })
      ));
    });
  });
  componentLinkedNets.filter((net) => !priorityBlockedNetIds.has(net.id)).forEach((net) => {
    const digitalDefinition = signalRuleDefinitions.find((definition) => definition.id === "digital");
    if (!digitalDefinition) return;
    const sources = effectiveSignalSourcesForNet(context, net, digitalDefinition);
    const inputs = effectiveSignalSinksForNet(context, net, digitalDefinition);
    inputs.forEach((input) => {
      const inputSources = sources.filter((source) => source.key !== input.key && source.node.id !== input.node.id);
      if (!shouldCheckDigitalSignalVoltage(net, inputSources)) return;
      const mismatches = inputSources.map((source) => ({
        source,
        voltage: context.resolveVoltageOut(source)
      })).map((source) => ({
        ...source,
        reason: digitalVoltageMismatchReason(source.voltage, input)
      })).filter((source) => source.reason !== void 0 && source.voltage !== void 0);
      if (mismatches.length === 0) return;
      const min = input.voltageMin !== void 0 ? formatVoltage(input.voltageMin) : "?";
      const max = input.voltageMax !== void 0 ? formatVoltage(input.voltageMax) : "?";
      const mismatchDescription = mismatches.map((mismatch) => `${describeHandle(mismatch.source)} (${formatVoltage(mismatch.voltage)} V)`).join(", ");
      issues.push(translatedIssue3(
        "network-rules",
        "digitalSignalVoltageMismatch",
        `network-digital-signal-voltage-mismatch-${input.key}`,
        "error",
        {
          input: describeHandle(input),
          min,
          max,
          sources: mismatchDescription
        },
        [
          ...handleTargets2(input),
          ...mismatches.flatMap((mismatch) => handleTargets2(mismatch.source))
        ],
        handleIssueOptions(input, "digital-signal-voltage-mismatch", 75, 45)
      ));
    });
  });
  componentLinkedNets.filter((net) => !priorityBlockedNetIds.has(net.id)).forEach((net) => {
    signalRuleDefinitions.forEach((definition) => {
      if (!net.classifications.includes(definition.classification)) return;
      const sources = effectiveSignalSourcesForNet(context, net, definition);
      if (sources.length <= 1) return;
      issues.push(translatedIssue3(
        "network-rules",
        "multipleSignalSources",
        `network-multiple-${definition.id}-sources-${net.id}`,
        "error",
        {
          signal: signalLabel(definition.id),
          sources: sources.map(describeHandle).join(", ")
        },
        [
          ...netTargets2(net),
          ...sources.flatMap(handleTargets2)
        ],
        netIssueOptions(net, `multiple-${definition.id}-sources`, 65, 55, {
          suppressedBy: ["mixed-digital-signal-types", "data-direction-wrong"]
        })
      ));
    });
  });
  componentLinkedNets.filter((net) => !priorityBlockedNetIds.has(net.id)).forEach((net) => {
    const supplyInputs = handlesWithAnyFunction(net.handles, ["suppl_in"]).filter((handle) => !isUsbFull(handle));
    const supplySources = net.classifications.includes("suppl_net_type") ? independentSupplySources(context, net) : [];
    if (supplyInputs.length > 0 && supplySources.length === 0) {
      issues.push(translatedIssue3(
        "network-rules",
        "supplyInputWithoutSource",
        `network-supply-input-without-source-${net.id}`,
        "error",
        { inputs: supplyInputs.map(describeHandle).join(", ") },
        [
          ...netTargets2(net),
          ...supplyInputs.flatMap(handleTargets2)
        ],
        netIssueOptions(net, "supply-input-without-source", 60, 40)
      ));
    }
    if (net.classifications.includes("suppl_net_type") && supplyInputs.length === 0 && !hasDigitalBiasConsumer(context, net)) {
      issues.push(translatedIssue3(
        "network-rules",
        "supplySourceWithoutConsumer",
        `network-supply-source-without-consumer-${net.id}`,
        "warning",
        void 0,
        netTargets2(net),
        netIssueOptions(net, "supply-source-without-consumer", 45, 120, {
          suppressedBy: [
            "mixed-classification",
            "mains-low-voltage-mixed",
            "pe-active-mixed",
            "multiple-supply-sources",
            "supply-voltage-mismatch"
          ]
        })
      ));
    }
  });
  componentLinkedNets.filter((net) => net.classifications.includes("suppl_net_type")).filter((net) => !priorityBlockedNetIds.has(net.id)).forEach((net) => {
    const sources = independentSupplySources(context, net);
    if (sources.length !== 1) return;
    const sourceVoltage = context.resolveVoltageOut(sources[0].handles[0]);
    if (sourceVoltage === void 0) return;
    const mismatchedInputs = net.handles.filter((handle) => hasVoltageTolerance(handle)).filter((handle) => !isUsbFull(handle)).filter((handle) => !isPassiveConnectorComponent(handle.node)).filter((handle) => !voltageMatchesHandleTolerance(sourceVoltage, handle));
    if (mismatchedInputs.length === 0) return;
    issues.push(translatedIssue3(
      "network-rules",
      "supplyVoltageMismatch",
      `network-supply-voltage-mismatch-${net.id}`,
      "error",
      {
        voltage: formatVoltage(sourceVoltage),
        inputs: mismatchedInputs.map(describeHandle).join(", ")
      },
      [
        ...netTargets2(net),
        ...sources[0].handles.flatMap(handleTargets2),
        ...mismatchedInputs.flatMap(handleTargets2)
      ],
      netIssueOptions(net, "supply-voltage-mismatch", 75, 42, {
        suppressedBy: ["multiple-supply-sources"]
      })
    ));
  });
  componentLinkedNets.filter((net) => net.classifications.includes("usb_net_type")).filter((net) => !priorityBlockedNetIds.has(net.id)).filter(isValidUsbPowerPairNet).forEach((net) => {
    const source = usbPowerSources(net)[0];
    const sourceVoltage = context.resolveVoltageOut(source);
    if (sourceVoltage === void 0) return;
    const mismatchedInputs = usbPowerSinks(net).filter((handle) => hasVoltageTolerance(handle)).filter((handle) => !voltageMatchesHandleTolerance(sourceVoltage, handle));
    if (mismatchedInputs.length === 0) return;
    issues.push(translatedIssue3(
      "network-rules",
      "supplyVoltageMismatch",
      `network-usb-supply-voltage-mismatch-${net.id}`,
      "error",
      {
        voltage: formatVoltage(sourceVoltage),
        inputs: mismatchedInputs.map(describeHandle).join(", ")
      },
      [
        ...netTargets2(net),
        ...handleTargets2(source),
        ...mismatchedInputs.flatMap(handleTargets2)
      ],
      netIssueOptions(net, "supply-voltage-mismatch", 75, 42)
    ));
  });
  componentLinkedNets.filter((net) => net.classifications.includes("suppl_net_type")).filter((net) => !priorityBlockedNetIds.has(net.id)).forEach((net) => {
    const issueForNet = checkSupplyVoltageUnknown(context, net);
    if (issueForNet) issues.push(issueForNet);
  });
  issues.push(
    ...checkClockedLedClockMissing(context),
    ...checkDigitalBackupPairMismatch(context),
    ...checkDataDirectionWrong(context),
    ...checkSignalOutputWithoutConsumer(context)
  );
  return issues;
};
var checkCustomComponentsUsed = (context) => {
  const issues = [];
  const customNodes = context.nodes.filter((node) => {
    return node.data?.componentRef?.source === "local";
  });
  if (customNodes.length > 0) {
    const componentNames = customNodes.map((node) => componentName3(node)).join(", ");
    customNodes.forEach((node) => {
      issues.push(translatedIssue3(
        "component-rules",
        "customComponentUsed",
        `custom-component-used-${node.id}`,
        "warning",
        { component: componentNames },
        [nodeTarget3(node)],
        {
          priority: 1,
          specificity: 10,
          fingerprint: {
            scope: "diagram",
            key: "custom-component-used",
            problem: "custom-component-used"
          }
        }
      ));
    });
  }
  return issues;
};
var runComponentRules = (context) => {
  const issues = [];
  const mainsInputRequirements = [
    {
      id: "line",
      label: "Line",
      inputFunction: "line_in",
      classification: "L_net_type"
    },
    {
      id: "neutral",
      label: "Neutral",
      inputFunction: "neutral_in",
      classification: "N_net_type"
    },
    {
      id: "pe",
      label: "PE",
      inputFunction: "pe_in",
      classification: "PE_net_type"
    }
  ];
  handlesByNode2(context).forEach((nodeHandles) => {
    const node = nodeHandles[0]?.node;
    if (!node) return;
    const requiredDisconnectedHandles = nodeHandles.filter((handle) => handle.handle.mustBeConnected === true && handle.connectedEdges.length === 0);
    if (requiredDisconnectedHandles.length > 0) {
      issues.push(translatedIssue3(
        "component-rules",
        "requiredPinUnconnected",
        `component-required-pin-unconnected-${node.id}`,
        "error",
        {
          component: componentName3(node),
          handles: requiredDisconnectedHandles.map(describeComponentHandle2).join(", ")
        },
        [
          nodeTarget3(node),
          ...requiredDisconnectedHandles.flatMap(handleTargets2)
        ],
        componentIssueOptions(node, "required-pin-unconnected", 70, 32)
      ));
    }
    const gndHandles = handlesWithAnyFunction(nodeHandles, ["gnd"]);
    const usbFullHandles = handlesWithAnyFunction(nodeHandles, ["usb_full"]);
    const hasUsbConnection = usbFullHandles.some((handle) => isValidUsbPowerPairNet(context.getNetByHandle(handle)));
    const hasInvalidUsbConnection = usbFullHandles.some((handle) => isInvalidUsbPowerPairNet(context.getNetByHandle(handle)));
    const hasGroundConnection = gndHandles.some((handle) => handleNetHasClassification(context, handle, "gnd_net_type"));
    if (gndHandles.length > 0 && !hasGroundConnection && !hasUsbConnection && !hasInvalidUsbConnection) {
      issues.push(translatedIssue3(
        "component-rules",
        "groundMissing",
        `component-ground-missing-${node.id}`,
        "error",
        { component: componentName3(node) },
        [
          nodeTarget3(node),
          ...gndHandles.flatMap(handleTargets2)
        ],
        componentIssueOptions(node, "ground-missing", 55, 60)
      ));
    }
    const supplyInputHandles = nodeHandles.filter((handle) => hasFunction4(handle, "suppl_in") && !hasFunction4(handle, "usb_full"));
    const hasSupplyNeed = supplyInputHandles.length > 0 || usbFullHandles.length > 0;
    const hasSupplyConnection = supplyInputHandles.some((handle) => supplyInputHasExternalSource(context, handle));
    const connectedSupplyInputsWithoutSource = supplyInputHandles.filter((handle) => handle.connectedEdges.length > 0 && !supplyInputHasExternalSource(context, handle));
    const preferSupplyNetIssue = connectedSupplyInputsWithoutSource.length > 0 && !hasSupplyConnection && !hasUsbConnection && !hasInvalidUsbConnection;
    if (hasSupplyNeed && !hasSupplyConnection && !hasUsbConnection && !hasInvalidUsbConnection && !preferSupplyNetIssue) {
      issues.push(translatedIssue3(
        "component-rules",
        "powerMissing",
        `component-power-missing-${node.id}`,
        "error",
        { component: componentName3(node) },
        [
          nodeTarget3(node),
          ...supplyInputHandles.flatMap(handleTargets2),
          ...usbFullHandles.flatMap(handleTargets2)
        ],
        componentIssueOptions(node, "power-missing", 55, 58)
      ));
    }
    mainsInputRequirements.forEach((requirement) => {
      const inputHandles = handlesWithAnyFunction(nodeHandles, [requirement.inputFunction]);
      const missingHandles = inputHandles.filter((handle) => !handleNetHasClassification(context, handle, requirement.classification));
      if (missingHandles.length === 0) return;
      issues.push(translatedIssue3(
        "component-rules",
        "mainsInputMissing",
        `component-${requirement.id}-input-missing-${node.id}`,
        "error",
        {
          component: componentName3(node),
          label: mainsInputLabel(requirement.id)
        },
        [
          nodeTarget3(node),
          ...missingHandles.flatMap(handleTargets2)
        ],
        {
          priority: 12,
          specificity: 70,
          fingerprint: {
            scope: "component",
            key: `${node.id}:${requirement.id}`,
            problem: "mains-input-missing"
          }
        }
      ));
    });
  });
  return [
    ...issues,
    ...checkCustomComponentsUsed(context),
    ...checkUnusedRequiredFunctionalGroup(context),
    ...checkDigitalLedSignalGroupGroundMissing(context),
    ...checkControlledOutputWithoutControlInput(context),
    ...checkAnalogLedColorChannelUnconnected(context),
    ...checkAnalogLedColorChannelMultiplePwmSignals(context),
    ...checkComponentHasOnlyOneTerminalConnected(context),
    ...checkCapacitorPolarityMismatch(context),
    ...checkMainsConnectorIncomplete(context),
    ...checkProtectiveEarthMissingForMetalOrMainsDevice(context),
    ...checkFuseCurrentMissingOrUnderspecified(context),
    ...checkIsolatedComponent(context),
    ...checkComponentDefinitionIncompleteForChecks(context),
    ...checkAmbiguousMultiFunctionHandle(context),
    ...runComponentSpecificRules(context)
  ];
};
var diagramCheckRules = [
  {
    id: "network-rules",
    get title() {
      return ruleText("network-rules", "title");
    },
    get description() {
      return ruleText("network-rules", "description");
    },
    issueKeys: [
      "groundMissing",
      "groundMultiple",
      "wireConnectedToHiddenOrMissingHandle",
      "mainsWireConnectedToLowVoltageComponent",
      "mainsLowVoltageMixed",
      "peActiveMixed",
      "rs485Mixed",
      "groundAndSupplyPolaritySwapped",
      "mixedClassifications",
      "multipleSupplySources",
      "usbPowerPairInvalid",
      "supplyVoltageUnknown",
      "signalSinkWithoutSource",
      "digitalSignalVoltageMismatch",
      "multipleSignalSources",
      "signalOutputWithoutConsumer",
      "dataDirectionWrong",
      "clockedLedClockMissing",
      "digitalBackupPairMismatch",
      "digitalBackupInputTiedToData",
      "digitalBackupInputNotGrounded",
      "supplyInputWithoutSource",
      "supplySourceWithoutConsumer",
      "supplyVoltageMismatch",
      "fuseBypassed",
      "wireWithoutPhysicalParameters",
      "sourceWireCrossSectionTooSmall",
      "sourceGroundWireCrossSectionTooSmall",
      "unfusedSupplyWireCrossSectionTooSmall",
      "fusedSupplyWireCrossSectionTooSmall",
      "ledSupplyInputNotAdequatelyProtected",
      "componentGroundWireCrossSectionSmallerThanSupply",
      "ledGroundWireCrossSectionSmallerThanSupply",
      "connectorGroundWireCrossSectionSmallerThanBranch",
      "pinWireCrossSectionTooLarge",
      "pinTotalCrossSectionTooLarge",
      "pinWireCrossSectionDifficult",
      "pinTotalCrossSectionDifficult",
      "duplicateParallelWire"
    ],
    check: runNetworkRules
  },
  {
    id: "component-rules",
    get title() {
      return ruleText("component-rules", "title");
    },
    get description() {
      return ruleText("component-rules", "description");
    },
    issueKeys: [
      "customComponentUsed",
      "requiredPinUnconnected",
      "groundMissing",
      "powerMissing",
      "mainsInputMissing",
      "unusedRequiredFunctionalGroup",
      "digitalLedSignalGroupGroundMissing",
      "controlledOutputWithoutControlInput",
      "analogLedColorChannelUnconnected",
      "analogLedColorChannelMultiplePwmSignals",
      "componentHasOnlyOneTerminalConnected",
      "capacitorPolarityMismatch",
      "mainsConnectorIncomplete",
      "protectiveEarthMissingForMetalOrMainsDevice",
      "fuseCurrentMissingOrUnderspecified",
      "isolatedComponent",
      "componentDefinitionIncompleteForChecks",
      "ambiguousMultiFunctionHandle",
      "sn74Ahct125nUsedChannelInputMissing",
      "sn74Ahct125nDirectLedOutputMissingSeriesResistor"
    ],
    check: runComponentRules
  }
];

// src/check/runDiagramCheck.ts
var DEFAULT_DIAGRAM_CHECK_DEDUPLICATION_MODE = "user-friendly";
function createDiagramCheckContextFromJson(jsonData) {
  const model = JSON.parse(jsonData);
  const nodes = model.nodes || [];
  const edges = model.edges || [];
  return createDiagramCheckContext(nodes, edges);
}
function runDiagramCheck(jsonData, options = {}) {
  const deduplicationMode = options.deduplicationMode || DEFAULT_DIAGRAM_CHECK_DEDUPLICATION_MODE;
  const model = JSON.parse(jsonData);
  const nodes = model.nodes || [];
  const settings = normalizeDiagramCheckSettings(options.checkSettings || model.checkSettings);
  if (nodes.length === 0) {
    const t2 = i18n_default.getFixedT(null, "main", "sidebar.check.issues.diagramEmpty");
    return [{
      id: "diagram-empty",
      severity: "info",
      priority: 100,
      specificity: 80,
      fingerprint: {
        scope: "diagram",
        key: "diagram",
        problem: "diagram-empty"
      },
      title: t2("title"),
      shortDescription: t2("shortDescription"),
      description: t2("description"),
      recommendation: t2("recommendation"),
      ruleId: "diagram-empty"
    }];
  }
  const context = createDiagramCheckContextFromJson(jsonData);
  const rawIssues = diagramCheckRules.flatMap((rule) => rule.check(context, settings));
  if (deduplicationMode === "diagnostic") {
    return rawIssues;
  }
  const issuesForMode = deduplicationMode === "user-friendly" ? rawIssues.filter((issue2) => !issue2.diagnosticOnly) : rawIssues;
  return normalizeDiagramCheckIssues(issuesForMode, {
    includeSuppressed: deduplicationMode === "diagnostic-with-suppression-markers"
  });
}

// scripts/diagramCheckRegression.ts
await i18n_default.changeLanguage("en");
var fixtureRoot = path2.join(process.cwd(), "simulation_test", "diagram_checks");
var readJson = (filePath) => JSON.parse(readFileSync(filePath, "utf8").replace(/^\uFEFF/, ""));
var fail = (caseName, target, message) => ({
  caseName,
  target,
  message
});
var issueMatchesExpectation = (issue2, expectedIssue) => (expectedIssue.ruleId === void 0 || issue2.ruleId === expectedIssue.ruleId) && (expectedIssue.idIncludes === void 0 || issue2.id.includes(expectedIssue.idIncludes)) && (expectedIssue.severity === void 0 || issue2.severity === expectedIssue.severity) && (expectedIssue.descriptionIncludes === void 0 || issue2.description.includes(expectedIssue.descriptionIncludes));
var issueLabel = (issue2) => `${issue2.severity}:${issue2.ruleId ?? issue2.id}:${issue2.description}`;
var compareCase = (casePath) => {
  const caseName = path2.basename(casePath);
  const diagram = readJson(path2.join(casePath, "diagram.json"));
  const expected = readJson(path2.join(casePath, "expected.json"));
  const issues = runDiagramCheck(JSON.stringify(diagram), { deduplicationMode: "diagnostic" });
  const filteredByRule = expected.filterRuleIds ? issues.filter((issue2) => expected.filterRuleIds?.includes(issue2.ruleId)) : issues;
  const filteredIssues = expected.filterIssueIdIncludes ? filteredByRule.filter((issue2) => expected.filterIssueIdIncludes?.some((idPart) => issue2.id.includes(idPart))) : filteredByRule;
  const failures2 = [];
  const usedIssueIndexes = /* @__PURE__ */ new Set();
  expected.expectedIssues.forEach((expectedIssue, index) => {
    const issueIndex = filteredIssues.findIndex((candidate, candidateIndex) => !usedIssueIndexes.has(candidateIndex) && issueMatchesExpectation(candidate, expectedIssue));
    if (issueIndex < 0) {
      failures2.push(fail(
        caseName,
        `expectedIssues[${index}]`,
        `matching issue was not found; actual issues: ${filteredIssues.map(issueLabel).join(" | ") || "(none)"}`
      ));
      return;
    }
    usedIssueIndexes.add(issueIndex);
  });
  if (filteredIssues.length !== expected.expectedIssues.length) {
    const unexpectedIssues = filteredIssues.filter((_, index) => !usedIssueIndexes.has(index)).map(issueLabel);
    failures2.push(fail(
      caseName,
      "issues",
      `expected ${expected.expectedIssues.length} issue(s), got ${filteredIssues.length}; unexpected: ${unexpectedIssues.join(" | ") || "(none)"}`
    ));
  }
  return failures2;
};
var casePaths = readdirSync(fixtureRoot, { withFileTypes: true }).filter((entry) => entry.isDirectory()).map((entry) => path2.join(fixtureRoot, entry.name)).filter((casePath) => existsSync(path2.join(casePath, "diagram.json")) && existsSync(path2.join(casePath, "expected.json"))).sort((a, b) => path2.basename(a).localeCompare(path2.basename(b)));
var failures = casePaths.flatMap(compareCase);
console.log(`Diagram-check regression cases: ${casePaths.length}`);
if (failures.length === 0) {
  console.log("All diagram-check regression checks passed.");
} else {
  console.error(`Diagram-check regression failures: ${failures.length}`);
  failures.forEach((item) => {
    console.error(`[${item.caseName}] ${item.target}: ${item.message}`);
  });
  process.exitCode = 1;
}
/*! Bundled license information:

react/cjs/react.production.js:
  (**
   * @license React
   * react.production.js
   *
   * Copyright (c) Meta Platforms, Inc. and affiliates.
   *
   * This source code is licensed under the MIT license found in the
   * LICENSE file in the root directory of this source tree.
   *)

react/cjs/react.development.js:
  (**
   * @license React
   * react.development.js
   *
   * Copyright (c) Meta Platforms, Inc. and affiliates.
   *
   * This source code is licensed under the MIT license found in the
   * LICENSE file in the root directory of this source tree.
   *)

use-sync-external-store/cjs/use-sync-external-store-shim.production.js:
  (**
   * @license React
   * use-sync-external-store-shim.production.js
   *
   * Copyright (c) Meta Platforms, Inc. and affiliates.
   *
   * This source code is licensed under the MIT license found in the
   * LICENSE file in the root directory of this source tree.
   *)

use-sync-external-store/cjs/use-sync-external-store-shim.development.js:
  (**
   * @license React
   * use-sync-external-store-shim.development.js
   *
   * Copyright (c) Meta Platforms, Inc. and affiliates.
   *
   * This source code is licensed under the MIT license found in the
   * LICENSE file in the root directory of this source tree.
   *)
*/
