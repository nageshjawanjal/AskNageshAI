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
      element.labels.forEach(
        (label) => {
          const text =
            normalizeText(
              label.innerText ||
              label.textContent
            );

          if (text) {
            labels.push(text);
          }
        }
      );
    }

    const ariaLabel =
      element.getAttribute(
        "aria-label"
      );

    if (ariaLabel) {
      labels.push(
        normalizeText(
          ariaLabel
        )
      );
    }

    const labelledBy =
      element.getAttribute(
        "aria-labelledby"
      );

    if (labelledBy) {
      labelledBy
        .split(/\s+/)
        .forEach((id) => {
          const label =
            document.getElementById(
              id
            );

          if (!label) {
            return;
          }

          const text =
            normalizeText(
              label.innerText ||
              label.textContent
            );

          if (text) {
            labels.push(text);
          }
        });
    }

    return [
      ...new Set(labels)
    ].join(" | ");
  }

  function getNearbyText(element) {
    const parent =
      element.parentElement;

    if (!parent) {
      return "";
    }

    return normalizeText(
      parent.innerText ||
      parent.textContent
    ).slice(0, 250);
  }

  function getFieldType(element) {
    if (
      element.tagName ===
      "SELECT"
    ) {
      return "select";
    }

    if (
      element.tagName ===
      "TEXTAREA"
    ) {
      return "textarea";
    }

    return (
      element.type ||
      "text"
    );
  }

  function isVisible(element) {
    if (!element) {
      return false;
    }

    const style =
      window.getComputedStyle(
        element
      );

    const rect =
      element.getBoundingClientRect();

    return (
      style.display !== "none" &&
      style.visibility !==
        "hidden" &&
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

  function getFields() {
    return getElements().map(
      (element, index) => ({
        index,

        tagName:
          element.tagName.toLowerCase(),

        type:
          getFieldType(element),

        name:
          element.getAttribute(
            "name"
          ) || "",

        id:
          element.id || "",

        placeholder:
          element.getAttribute(
            "placeholder"
          ) || "",

        ariaLabel:
          element.getAttribute(
            "aria-label"
          ) || "",

        label:
          getLabelText(
            element
          ),

        nearbyText:
          getNearbyText(
            element
          ),

        required:
          element.required,

        disabled:
          element.disabled,

        readOnly:
          element.readOnly,

        value:
          element.value || ""
      })
    );
  }

  function detectForm() {
    try {
      const fields =
        getFields();

      return {
        type:
          "FORM_DETECTED",

        url:
          window.location.href,

        title:
          document.title,

        fieldCount:
          fields.length,

        fields
      };
    } catch (error) {
      console.error(
        "[Ask Nagesh] Detection error:",
        error
      );

      return {
        type:
          "FORM_DETECTED",

        url:
          window.location.href,

        title:
          document.title,

        fieldCount: 0,

        fields: [],

        error:
          error.message
      };
    }
  }

  function getFieldIdentity(
    field
  ) {
    return [
      field?.id,
      field?.name,
      field?.label,
      field?.ariaLabel,
      field?.placeholder,
      field?.nearbyText
    ]
      .filter(Boolean)
      .join(" ")
      .toLowerCase();
  }

  function findField(
    field
  ) {
    const elements =
      getElements();

    /*
     * First try the original index.
     *
     * Because autofill now performs a fresh
     * scan immediately before filling, this is
     * reliable for the current DOM snapshot.
     */
    if (
      Number.isInteger(
        field?.index
      ) &&
      elements[field.index]
    ) {
      const candidate =
        elements[field.index];

      /*
       * Verify that the current element still
       * resembles the detected field.
       */
      const candidateData = {
        id:
          candidate.id || "",

        name:
          candidate.getAttribute(
            "name"
          ) || "",

        label:
          getLabelText(
            candidate
          ),

        ariaLabel:
          candidate.getAttribute(
            "aria-label"
          ) || "",

        placeholder:
          candidate.getAttribute(
            "placeholder"
          ) || ""
      };

      const detectedIdentity =
        getFieldIdentity(
          field
        );

      const currentIdentity =
        getFieldIdentity(
          candidateData
        );

      if (
        detectedIdentity &&
        currentIdentity &&
        (
          detectedIdentity
            .includes(
              currentIdentity
            ) ||
          currentIdentity
            .includes(
              detectedIdentity
            )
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
        document.getElementById(
          field.id
        );

      if (
        isVisible(candidate)
      ) {
        return candidate;
      }
    }

    /*
     * Third pass: exact unique name.
     */
    if (field?.name) {
      const matches =
        Array.from(
          document.querySelectorAll(
            `[name="${CSS.escape(field.name)}"]`
          )
        ).filter(
          isVisible
        );

      if (
        matches.length === 1
      ) {
        return matches[0];
      }
    }

    /*
     * Fourth pass: placeholder.
     */
    if (
      field?.placeholder
    ) {
      const matches =
        Array.from(
          document.querySelectorAll(
            `[placeholder="${CSS.escape(field.placeholder)}"]`
          )
        ).filter(
          isVisible
        );

      if (
        matches.length === 1
      ) {
        return matches[0];
      }
    }

    /*
     * Final fallback.
     */
    return (
      elements[field?.index] ||
      null
    );
  }

  function setNativeValue(
    element,
    value
  ) {
    const prototype =
      element instanceof
      HTMLTextAreaElement
        ? HTMLTextAreaElement
            .prototype
        : element instanceof
          HTMLSelectElement
          ? HTMLSelectElement
              .prototype
          : HTMLInputElement
              .prototype;

    const descriptor =
      Object.getOwnPropertyDescriptor(
        prototype,
        "value"
      );

    if (
      descriptor?.set
    ) {
      descriptor.set.call(
        element,
        value
      );
    } else {
      element.value =
        value;
    }
  }

  function dispatchEvents(
    element
  ) {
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

  function getValue(
    element
  ) {
    return normalizeText(
      element.value
    );
  }

  function valuesMatch(
    actual,
    expected
  ) {
    return (
      normalizeText(
        actual
      ).toLowerCase() ===
      normalizeText(
        expected
      ).toLowerCase()
    );
  }

  function fillSelect(
    element,
    value
  ) {
    const target =
      normalizeText(
        value
      ).toLowerCase();

    const option =
      Array.from(
        element.options
      ).find(
        (item) =>
          normalizeText(
            item.value
          ).toLowerCase() ===
          target
      ) ||
      Array.from(
        element.options
      ).find(
        (item) =>
          normalizeText(
            item.textContent
          ).toLowerCase() ===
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

  async function fillField(
    field
  ) {
    const value =
      field?.valueToFill;

    if (
      value === undefined ||
      value === null ||
      value === ""
    ) {
      return {
        index:
          field?.index,

        mappedKey:
          field?.mappedKey,

        success: false,

        status:
          "skipped",

        reason:
          "No value supplied"
      };
    }

    const element =
      findField(field);

    if (!element) {
      return {
        index:
          field.index,

        mappedKey:
          field.mappedKey,

        success: false,

        status:
          "failed",

        reason:
          "Field not found"
      };
    }

    if (
      element.disabled
    ) {
      return {
        index:
          field.index,

        mappedKey:
          field.mappedKey,

        success: false,

        status:
          "skipped",

        reason:
          "Field is disabled"
      };
    }

    if (
      element.readOnly
    ) {
      return {
        index:
          field.index,

        mappedKey:
          field.mappedKey,

        success: false,

        status:
          "skipped",

        reason:
          "Field is read-only"
      };
    }

    const expected =
      String(value);

    const current =
      getValue(element);

    if (
      valuesMatch(
        current,
        expected
      )
    ) {
      return {
        index:
          field.index,

        mappedKey:
          field.mappedKey,

        success: true,

        status:
          "alreadyMatched",

        value:
          current
      };
    }

    element.focus({
      preventScroll: true
    });

    let filled =
      false;

    if (
      element.tagName ===
      "SELECT"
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
        index:
          field.index,

        mappedKey:
          field.mappedKey,

        success: false,

        status:
          "failed",

        reason:
          "Value could not be applied"
      };
    }

    dispatchEvents(
      element
    );

    /*
     * Allow the page framework to process
     * input/change events.
     */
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
        index:
          field.index,

        mappedKey:
          field.mappedKey,

        success: false,

        status:
          "verificationFailed",

        value:
          actual,

        reason:
          "The page did not retain the supplied value"
      };
    }

    return {
      index:
        field.index,

      mappedKey:
        field.mappedKey,

      success: true,

      status:
        "filled",

      value:
        actual
    };
  }

  async function autofillFields(
    fields
  ) {
    const results = [];

    for (
      const field of
        fields || []
    ) {
      try {
        const result =
          await fillField(
            field
          );

        results.push(
          result
        );
      } catch (error) {
        results.push({
          index:
            field?.index,

          mappedKey:
            field?.mappedKey,

          success: false,

          status:
            "failed",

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
