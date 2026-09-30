(function () {
  "use strict";

  function normalizeText(value) {
    return String(value || "")
      .replace(/\s+/g, " ")
      .trim();
  }

  function getLabelText(element) {
    const labels = [];

    if (element.labels) {
      element.labels.forEach((label) => {
        const text = normalizeText(
          label.innerText || label.textContent
        );

        if (text) {
          labels.push(text);
        }
      });
    }

    const ariaLabel = element.getAttribute("aria-label");

    if (ariaLabel) {
      labels.push(normalizeText(ariaLabel));
    }

    const labelledBy = element.getAttribute("aria-labelledby");

    if (labelledBy) {
      labelledBy.split(/\s+/).forEach((id) => {
        const label = document.getElementById(id);

        if (!label) {
          return;
        }

        const text = normalizeText(
          label.innerText || label.textContent
        );

        if (text) {
          labels.push(text);
        }
      });
    }

    /*
     * Some forms place the option text beside the input
     * without using a <label>.
     */
    const parent = element.parentElement;

    if (parent) {
      const parentText = normalizeText(
        parent.innerText || parent.textContent
      );

      if (parentText) {
        labels.push(parentText.slice(0, 200));
      }
    }

    return [...new Set(labels)].join(" | ");
  }

  function getNearbyText(element) {
    const parent = element.parentElement;

    if (!parent) {
      return "";
    }

    return normalizeText(
      parent.innerText || parent.textContent
    ).slice(0, 250);
  }

  function getFieldType(element) {
    if (element.tagName === "SELECT") {
      return "select";
    }

    if (element.tagName === "TEXTAREA") {
      return "textarea";
    }

    return element.type || "text";
  }

  function isVisible(element) {
    if (!element) {
      return false;
    }

    const style = window.getComputedStyle(element);
    const rect = element.getBoundingClientRect();

    return (
      style.display !== "none" &&
      style.visibility !== "hidden" &&
      style.opacity !== "0" &&
      rect.width > 0 &&
      rect.height > 0
    );
  }

  function getElements() {
    return Array.from(
      document.querySelectorAll(
        "input:not([type='hidden']), textarea, select"
      )
    ).filter(isVisible);
  }

  function getRadioGroupText(element) {
    if (element.type !== "radio") {
      return "";
    }

    const name = element.getAttribute("name");

    if (!name) {
      return "";
    }

    const group = Array.from(
      document.querySelectorAll(
        `input[type="radio"][name="${CSS.escape(name)}"]`
      )
    ).filter(isVisible);

    return group
      .map((radio) => getLabelText(radio))
      .filter(Boolean)
      .join(" | ");
  }

  function getFields() {
    return getElements().map((element, index) => ({
      index,

      tagName: element.tagName.toLowerCase(),

      type: getFieldType(element),

      name: element.getAttribute("name") || "",

      id: element.id || "",

      placeholder:
        element.getAttribute("placeholder") || "",

      ariaLabel:
        element.getAttribute("aria-label") || "",

      label: getLabelText(element),

      nearbyText: getNearbyText(element),

      groupText: getRadioGroupText(element),

      required: element.required,

      disabled: element.disabled,

      readOnly: element.readOnly,

      value: element.value || "",

      checked:
        element.type === "radio" ||
        element.type === "checkbox"
          ? Boolean(element.checked)
          : undefined
    }));
  }

  function detectForm() {
    try {
      const fields = getFields();

      return {
        type: "FORM_DETECTED",

        url: window.location.href,

        title: document.title,

        fieldCount: fields.length,

        fields
      };
    } catch (error) {
      console.error(
        "[Ask Nagesh] Detection error:",
        error
      );

      return {
        type: "FORM_DETECTED",

        url: window.location.href,

        title: document.title,

        fieldCount: 0,

        fields: [],

        error: error.message
      };
    }
  }

  function getFieldIdentity(field) {
    return [
      field?.id,
      field?.name,
      field?.label,
      field?.ariaLabel,
      field?.placeholder,
      field?.nearbyText,
      field?.groupText
    ]
      .filter(Boolean)
      .join(" ")
      .toLowerCase();
  }

  function findField(field) {
    const elements = getElements();

    /*
     * First try the original index.
     *
     * Autofill performs a fresh scan immediately
     * before filling, so this normally remains stable.
     */
    if (
      Number.isInteger(field?.index) &&
      elements[field.index]
    ) {
      const candidate = elements[field.index];

      const candidateData = {
        id: candidate.id || "",

        name:
          candidate.getAttribute("name") || "",

        label: getLabelText(candidate),

        ariaLabel:
          candidate.getAttribute("aria-label") || "",

        placeholder:
          candidate.getAttribute("placeholder") || "",

        nearbyText: getNearbyText(candidate),

        groupText:
          getRadioGroupText(candidate)
      };

      const detectedIdentity =
        getFieldIdentity(field);

      const currentIdentity =
        getFieldIdentity(candidateData);

      if (
        detectedIdentity &&
        currentIdentity &&
        (
          detectedIdentity.includes(currentIdentity) ||
          currentIdentity.includes(detectedIdentity)
        )
      ) {
        return candidate;
      }
    }

    /*
     * Second pass: exact ID.
     */
    if (field?.id) {
      const candidate =
        document.getElementById(field.id);

      if (isVisible(candidate)) {
        return candidate;
      }
    }

    /*
     * Third pass: exact unique name.
     *
     * Important:
     * Radio groups intentionally contain multiple
     * elements with the same name, so this is only
     * used when the name is unique.
     */
    if (field?.name) {
      const matches =
        Array.from(
          document.querySelectorAll(
            `[name="${CSS.escape(field.name)}"]`
          )
        ).filter(isVisible);

      if (matches.length === 1) {
        return matches[0];
      }
    }

    /*
     * Fourth pass: placeholder.
     */
    if (field?.placeholder) {
      const matches =
        Array.from(
          document.querySelectorAll(
            `[placeholder="${CSS.escape(field.placeholder)}"]`
          )
        ).filter(isVisible);

      if (matches.length === 1) {
        return matches[0];
      }
    }

    /*
     * Final fallback.
     */
    return elements[field?.index] || null;
  }

  function setNativeValue(element, value) {
    const prototype =
      element instanceof HTMLTextAreaElement
        ? HTMLTextAreaElement.prototype
        : element instanceof HTMLSelectElement
          ? HTMLSelectElement.prototype
          : HTMLInputElement.prototype;

    const descriptor =
      Object.getOwnPropertyDescriptor(
        prototype,
        "value"
      );

    if (descriptor?.set) {
      descriptor.set.call(element, value);
    } else {
      element.value = value;
    }
  }

  function dispatchEvents(element) {
    element.dispatchEvent(
      new Event("input", {
        bubbles: true,
        composed: true
      })
    );

    element.dispatchEvent(
      new Event("change", {
        bubbles: true,
        composed: true
      })
    );

    element.dispatchEvent(
      new Event("blur", {
        bubbles: true,
        composed: true
      })
    );
  }

  function getValue(element) {
    if (
      element.type === "radio" ||
      element.type === "checkbox"
    ) {
      return element.checked
        ? "true"
        : "false";
    }

    return normalizeText(element.value);
  }

  function normalizeBoolean(value) {
    const normalized = normalizeText(value).toLowerCase();

    if (
      [
        "true",
        "yes",
        "y",
        "1",
        "checked",
        "on"
      ].includes(normalized)
    ) {
      return true;
    }

    if (
      [
        "false",
        "no",
        "n",
        "0",
        "unchecked",
        "off"
      ].includes(normalized)
    ) {
      return false;
    }

    return null;
  }

  function valuesMatch(actual, expected) {
    return (
      normalizeText(actual).toLowerCase() ===
      normalizeText(expected).toLowerCase()
    );
  }

  function booleanValuesMatch(actual, expected) {
    const expectedBoolean =
      normalizeBoolean(expected);

    if (expectedBoolean === null) {
      return false;
    }

    return Boolean(actual) === expectedBoolean;
  }

  function fillSelect(element, value) {
    const target =
      normalizeText(value).toLowerCase();

    const option =
      Array.from(element.options).find(
        (item) =>
          normalizeText(item.value).toLowerCase() ===
          target
      ) ||
      Array.from(element.options).find(
        (item) =>
          normalizeText(item.textContent).toLowerCase() ===
          target
      );

    if (!option) {
      return false;
    }

    setNativeValue(
      element,
      option.value
    );

    return true;
  }

  function getRadioGroup(element) {
    if (element.type !== "radio") {
      return [element];
    }

    const name =
      element.getAttribute("name");

    if (!name) {
      return [element];
    }

    return Array.from(
      document.querySelectorAll(
        `input[type="radio"][name="${CSS.escape(name)}"]`
      )
    ).filter(isVisible);
  }

  function getOptionText(element) {
    const label = getLabelText(element);

    if (label) {
      return label;
    }

    return normalizeText(
      element.value
    );
  }

  function findMatchingRadio(
    element,
    expected
  ) {
    const group =
      getRadioGroup(element);

    const target =
      normalizeText(expected).toLowerCase();

    /*
     * First match the actual option value.
     */
    let match = group.find(
      (radio) =>
        normalizeText(radio.value).toLowerCase() ===
        target
    );

    if (match) {
      return match;
    }

    /*
     * Then match the visible label.
     */
    match = group.find(
      (radio) =>
        normalizeText(
          getOptionText(radio)
        ).toLowerCase() === target
    );

    if (match) {
      return match;
    }

    /*
     * Handle common boolean answers such as:
     * Yes / No
     * True / False
     */
    const expectedBoolean =
      normalizeBoolean(expected);

    if (expectedBoolean !== null) {
      const candidates = group.filter(
        (radio) => {
          const text =
            normalizeText(
              getOptionText(radio)
            ).toLowerCase();

          if (expectedBoolean) {
            return [
              "yes",
              "true",
              "y",
              "1"
            ].includes(text);
          }

          return [
            "no",
            "false",
            "n",
            "0"
          ].includes(text);
        }
      );

      if (candidates.length === 1) {
        return candidates[0];
      }
    }

    return null;
  }

  function fillRadio(
    element,
    value
  ) {
    const target =
      findMatchingRadio(
        element,
        value
      );

    if (!target) {
      return {
        success: false,
        reason:
          "Matching radio option not found"
      };
    }

    const group =
      getRadioGroup(target);

    group.forEach((radio) => {
      if (radio !== target && radio.checked) {
        radio.click();
      }
    });

    if (!target.checked) {
      target.click();
    }

    return {
      success: true,
      element: target
    };
  }

  function fillCheckbox(
    element,
    value
  ) {
    const expected =
      normalizeBoolean(value);

    if (expected === null) {
      return {
        success: false,
        reason:
          "Checkbox value must be Yes/No or true/false"
      };
    }

    if (
      Boolean(element.checked) !==
      expected
    ) {
      element.click();
    }

    return {
      success: true,
      element
    };
  }

  async function fillField(field) {
    const value =
      field?.valueToFill;

    if (
      value === undefined ||
      value === null ||
      value === ""
    ) {
      return {
        index: field?.index,

        mappedKey:
          field?.mappedKey,

        success: false,

        status: "skipped",

        reason: "No value supplied"
      };
    }

    const element =
      findField(field);

    if (!element) {
      return {
        index: field.index,

        mappedKey:
          field.mappedKey,

        success: false,

        status: "failed",

        reason: "Field not found"
      };
    }

    if (element.disabled) {
      return {
        index: field.index,

        mappedKey:
          field.mappedKey,

        success: false,

        status: "skipped",

        reason: "Field is disabled"
      };
    }

    if (
      element.readOnly &&
      element.type !== "radio" &&
      element.type !== "checkbox"
    ) {
      return {
        index: field.index,

        mappedKey:
          field.mappedKey,

        success: false,

        status: "skipped",

        reason: "Field is read-only"
      };
    }

    const expected =
      String(value);

    /*
     * Radio handling.
     */
    if (element.type === "radio") {
      const target =
        findMatchingRadio(
          element,
          expected
        );

      if (!target) {
        return {
          index: field.index,

          mappedKey:
            field.mappedKey,

          success: false,

          status: "failed",

          reason:
            "Matching radio option not found"
        };
      }

      if (target.checked) {
        return {
          index: field.index,

          mappedKey:
            field.mappedKey,

          success: true,

          status: "alreadyMatched",

          value:
            getOptionText(target)
        };
      }

      const result =
        fillRadio(
          element,
          expected
        );

      if (!result.success) {
        return {
          index: field.index,

          mappedKey:
            field.mappedKey,

          success: false,

          status: "failed",

          reason: result.reason
        };
      }

      dispatchEvents(
        result.element
      );

      await new Promise(
        (resolve) =>
          setTimeout(resolve, 100)
      );

      if (!result.element.checked) {
        return {
          index: field.index,

          mappedKey:
            field.mappedKey,

          success: false,

          status:
            "verificationFailed",

          reason:
            "Radio selection was not retained"
        };
      }

      return {
        index: field.index,

        mappedKey:
          field.mappedKey,

        success: true,

        status: "filled",

        value:
          getOptionText(
            result.element
          )
      };
    }

    /*
     * Checkbox handling.
     */
    if (element.type === "checkbox") {
      const expectedBoolean =
        normalizeBoolean(expected);

      if (expectedBoolean === null) {
        return {
          index: field.index,

          mappedKey:
            field.mappedKey,

          success: false,

          status: "skipped",

          reason:
            "Checkbox requires Yes/No or true/false"
        };
      }

      if (
        Boolean(element.checked) ===
        expectedBoolean
      ) {
        return {
          index: field.index,

          mappedKey:
            field.mappedKey,

          success: true,

          status: "alreadyMatched",

          value:
            element.checked
        };
      }

      const result =
        fillCheckbox(
          element,
          expected
        );

      if (!result.success) {
        return {
          index: field.index,

          mappedKey:
            field.mappedKey,

          success: false,

          status: "failed",

          reason: result.reason
        };
      }

      dispatchEvents(
        result.element
      );

      await new Promise(
        (resolve) =>
          setTimeout(resolve, 100)
      );

      if (
        Boolean(
          result.element.checked
        ) !== expectedBoolean
      ) {
        return {
          index: field.index,

          mappedKey:
            field.mappedKey,

          success: false,

          status:
            "verificationFailed",

          value:
            result.element.checked,

          reason:
            "Checkbox state was not retained"
        };
      }

      return {
        index: field.index,

        mappedKey:
          field.mappedKey,

        success: true,

        status: "filled",

        value:
          result.element.checked
      };
    }

    const current =
      getValue(element);

    if (
      valuesMatch(
        current,
        expected
      )
    ) {
      return {
        index: field.index,

        mappedKey:
          field.mappedKey,

        success: true,

        status: "alreadyMatched",

        value: current
      };
    }

    element.focus({
      preventScroll: true
    });

    let filled = false;

    if (
      element.tagName === "SELECT"
    ) {
      filled =
        fillSelect(
          element,
          expected
        );
    } else {
      setNativeValue(
        element,
        expected
      );

      filled = true;
    }

    if (!filled) {
      return {
        index: field.index,

        mappedKey:
          field.mappedKey,

        success: false,

        status: "failed",

        reason:
          "Value could not be applied"
      };
    }

    dispatchEvents(
      element
    );

    await new Promise(
      (resolve) =>
        setTimeout(
          resolve,
          100
        )
    );

    const actual =
      getValue(element);

    if (
      !valuesMatch(
        actual,
        expected
      )
    ) {
      return {
        index: field.index,

        mappedKey:
          field.mappedKey,

        success: false,

        status:
          "verificationFailed",

        value: actual,

        reason:
          "The page did not retain the supplied value"
      };
    }

    return {
      index: field.index,

      mappedKey:
        field.mappedKey,

      success: true,

      status: "filled",

      value: actual
    };
  }

  async function autofillFields(
    fields
  ) {
    const results = [];

    for (
      const field of fields || []
    ) {
      try {
        const result =
          await fillField(
            field
          );

        results.push(result);
      } catch (error) {
        results.push({
          index: field?.index,

          mappedKey:
            field?.mappedKey,

          success: false,

          status: "failed",

          reason:
            error.message
        });
      }
    }

    return {
      success:
        results.some(
          (item) =>
            item.success
        ),

      results
    };
  }

  chrome.runtime.onMessage.addListener(
    (
      message,
      sender,
      sendResponse
    ) => {
      if (
        message?.type ===
        "GET_FORM_FIELDS"
      ) {
        sendResponse(
          detectForm()
        );

        return true;
      }

      if (
        message?.type ===
        "AUTOFILL_FIELDS"
      ) {
        autofillFields(
          message.fields
        )
          .then(
            sendResponse
          )
          .catch(
            (error) => {
              sendResponse({
                success: false,
                results: [],
                error:
                  error.message
              });
            }
          );

        return true;
      }

      return false;
    }
  );

  detectForm();

  let detectionTimeout;

  const observer =
    new MutationObserver(
      () => {
        clearTimeout(
          detectionTimeout
        );

        detectionTimeout =
          setTimeout(
            () => {
              detectForm();
            },
            700
          );
      }
    );

  if (document.body) {
    observer.observe(
      document.body,
      {
        childList: true,
        subtree: true
      }
    );
  }
})();
