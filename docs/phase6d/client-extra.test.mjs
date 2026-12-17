import test from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import ts from "typescript";

function service(name, deps = {}) {
  const text = fs.readFileSync("../school-client/client/src/services/" + name + ".ts", "utf8");
  const { outputText } = ts.transpileModule(text, {
    compilerOptions: { module: ts.ModuleKind.CommonJS, target: ts.ScriptTarget.ES2022 },
  });
  const api = {};
  new Function("exports", "require", "localStorage", outputText)(api, (key) => deps[key] || {}, {
    setItem() {},
  });
  return api;
}

test("school forms provide the selected identifier and school code to the matching service", async () => {
  const sent = [];
  const noop = () => {};
  const auth = service("Auth", {
    "./apis": service("apis"),
    "./apiConnecter": {
      apiConnector: async (method, url, body) => {
        sent.push([method, new URL(url).pathname, body]);
        return { data: { user: { id: 7 } } };
      },
    },
    "react-hot-toast": {
      toast: {
        loading: noop,
        dismiss: noop,
        success: noop,
        error(e) {
          throw Error(e);
        },
      },
    },
    "@/redux/authSlice": { setUser: noop },
  });
  const schoolCode = "LOCAL",
    email = "member@example.invalid",
    mobile = "9000000001";
  for (const id of [email, mobile]) {
    await auth.login({ schoolCode, email: id, password: "placeholder", router: { replace: noop } })(
      noop,
    );
    assert.deepEqual(sent.pop(), [
      "POST",
      "/api/auth/login",
      { schoolCode, ...(id === email ? { email } : { mobile }), password: "placeholder" },
    ]);
  }
  await auth.forgotPassword(schoolCode, email, noop)();
  assert.deepEqual(sent.pop(), ["POST", "/api/auth/forgot-password", { schoolCode, email }]);
  await auth.resetPassword("placeholder", "test-link", noop)();
  assert.equal(sent.pop()[1], "/api/auth/reset-password");
});

test("parallel expired sessions share one mocked refresh and each retry once", async () => {
  let handle,
    refresh = 0,
    retries = 0;
  const instance = async (cfg) => {
    assert.equal(cfg._retry, true);
    retries++;
  };
  instance.post = async (url) => {
    assert.equal(url, "/auth/refresh");
    refresh++;
  };
  instance.interceptors = {
    response: {
      use(_, failure) {
        handle = failure;
      },
    },
  };
  service("axiosInstance", {
    axios: {
      default: {
        create(options) {
          assert.equal(options.withCredentials, true);
          return instance;
        },
      },
    },
  });
  const failure = (url) => ({ response: { status: 401 }, config: { url } });
  await Promise.all([handle(failure("/schools/me")), handle(failure("/subscriptions/current"))]);
  assert.equal(refresh, 1);
  assert.equal(retries, 2);
  await assert.rejects(handle(failure("/auth/login")));
  assert.equal(refresh, 1);
});

test("class report passes filters as query values and retains pagination", async () => {
  const payment = service("paymentService", {
    "./apiConnecter": {
      apiConnector: async (...args) => {
        assert.deepEqual(args, ["GET", "/payments/report?classId=3&academicYearId=6"]);
        return { data: { payments: [{ studentId: 5 }], pagination: { total: 1 } } };
      },
    },
  });
  const { data } = await payment.getClassPaymentReportAPI({ classId: 3, academicYearId: 6 });
  assert.equal(data.students[0].studentId, 5);
  assert.equal(data.pagination.total, 1);
});
